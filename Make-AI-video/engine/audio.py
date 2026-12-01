"""Giọng đọc cho một bài: clone giọng VieNeu (mặc định) -> cắt lặng -> tempo -> mốc từ (whisper) -> narration.mp3 + timing.json"""
import difflib
import hashlib
import json
import re
import subprocess
import unicodedata
from pathlib import Path

VOICES = Path(r"D:\AI\Make-AI-video\voices")
VIENEU_PY = Path(r"D:\AI\Repos\html-video\vieneu\.venv\Scripts\python.exe")
DEFAULT_REF = VOICES / "giong-trung-am-ap" / "ref_tu-nhien.wav"
DEFAULT_TEMPO = 0.9  # người dùng chốt 0.9: chậm hơn nữa thì giọng bị "bể"
GAP = 0.35

# Phiên âm cho TTS (VieNeu đọc chữ HOA thành từng chữ cái). Bổ sung dần khi gặp từ mới.
PRONOUNCE = {
    "AI": "ây ai", "TVC": "ti vi xi", "km/h": "ki lô mét một giờ", "%": " phần trăm",
    "Boeing": "bô ing", "Newton": "niu tơn", "byte": "bai", "bit": "bít",
    "USB": "u ét bê", "CPU": "xê pê u", "RAM": "ram", "Internet": "in tơ nét", "internet": "in tơ nét",
    "email": "i meo", "Email": "i meo", "web": "oép", "website": "oép sai", "Pascal": "pát xcan",
    "Pascaline": "pát xca lin", "Babbage": "ba bết", "ENIAC": "ê ni ắc", "Wi-Fi": "oai phai", "Wifi": "oai phai",
    "Scratch": "xờ crát", "PowerPoint": "pao ơ poi", "Word": "uốt", "Excel": "ích xeo", "Google": "gu gồ",
    "Start": "xờ tát", "Shut down": "sắt đao", "File Explorer": "phai ích xờ plo rơ", "Search": "xơ chờ",
    "Ctrl": "con trôn", "F5": "ép năm", "Tab": "táp", "Esc": "ét", "Scratch": "xờ crát", "Insert": "in xớt",
    "Pictures": "pích chơ", "Slide": "xlai", "New Slide": "niu xlai", "Save": "xếp", "Save As": "xếp ét",
    "Enter": "en tơ", "Data": "đê ta", "Sort": "xo", "Add Level": "át le vồ", "Filter": "phin tơ",
    "Home": "hôm", "Chrome": "crôm", "Edge": "ét", "Copy": "cóp pi", "Paste": "pết", "Cut": "cắt",
    "Delete": "đi lít", "Rename": "ri nêm", "New": "niu", "Folder": "phôn đơ",
    "Properties": "prô pơ tì", "zip": "dip", "Windows": "uyn đâu", "Android": "an đroi", "iOS": "ai ô ét",
    "0": "không", "1": "một", "2": "hai", "3": "ba", "4": "bốn", "5": "năm", "8": "tám", "10": "mười",
}


def probe(path: Path) -> float:
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "default=noprint_wrappers=1:nokey=1", str(path)])
    return float(out.strip())


def normalize_for_tts(text: str, extra: dict = None) -> str:
    text = text.replace("*", "")
    table = {**PRONOUNCE, **(extra or {})}
    for k in sorted(table, key=len, reverse=True):  # cụm dài thay trước (A1:C4 trước A1, A)
        v = table[k]
        text = re.sub(rf"(?<![\w-]){re.escape(k)}(?![\w-])", v, text)
    return re.sub(r"\s+", " ", text.lower()).strip()


def tok(w: str) -> str:
    return re.sub(r"[^\w]", "", unicodedata.normalize("NFC", w.lower()))


def align(script_text: str, heard: list, offset: float) -> list:
    """Gán mốc whisper cho đúng từng chữ của kịch bản; từ nghe sai thì nội suy."""
    words = script_text.replace("*", "").split()
    a = [tok(w) for w in words]
    b = [tok(h["w"]) for h in heard]
    times = [None] * len(words)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (heard[blk.b + k]["t"], heard[blk.b + k]["d"])
    known = [i for i, t in enumerate(times) if t]
    end_t = heard[-1]["t"] + heard[-1]["d"] if heard else 1.0
    for i in range(len(words)):
        if times[i]:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        t0 = times[prev][0] + times[prev][1] if prev is not None else 0.0
        t1 = times[nxt][0] if nxt is not None else end_t
        lo = prev if prev is not None else -1
        hi = nxt if nxt is not None else len(words)
        frac = (i - lo) / (hi - lo)
        times[i] = (t0 + (t1 - t0) * frac, max(0.12, (t1 - t0) / (hi - lo)))
    return [{"w": re.sub(r"^[\"“(]+|[\"”).,!?;:…]+$", "", w), "k": tok(w), "t": round(offset + t, 3), "d": round(d, 3)}
            for w, (t, d) in zip(words, times)]


_model = None


def transcribe(path: Path) -> list:
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = _model.transcribe(str(path), language="vi", word_timestamps=True)
    return [{"w": w.word.strip(), "t": w.start, "d": w.end - w.start} for s in segs for w in s.words]


def run(lesson_dir: Path, lesson: dict, force=False) -> dict:
    assets = lesson_dir / "assets"
    assets.mkdir(exist_ok=True)
    scenes = lesson["scenes"]
    tempo = lesson.get("tempo", DEFAULT_TEMPO)
    ref = Path(lesson.get("voice_ref", DEFAULT_REF))
    # Chỉ tạo lại cảnh nào đổi lời/giọng/tempo (băm nội dung)
    cache_f = assets / "audio_cache.json"
    cache = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() and not force else {}
    def key(sc):
        return hashlib.sha1(f"{sc['text']}|{ref}|{tempo}".encode()).hexdigest()[:12]
    todo = [sc for sc in scenes if cache.get(sc["id"]) != key(sc) or not (assets / f"scene_{sc['id']}.mp3").exists()]
    if todo:
        extra = lesson.get("pronounce", {})
        jobs = {"ref": str(ref), "items": [{"text": normalize_for_tts(sc["text"], extra), "out": str(assets / f"raw_{sc['id']}.wav")}
                                           for sc in todo]}
        jf = assets / "vieneu_jobs.json"
        jf.write_text(json.dumps(jobs, ensure_ascii=False, indent=1), encoding="utf-8")
        subprocess.check_call([str(VIENEU_PY), str(VOICES / "vieneu_synth.py"), str(jf)],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        trim = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
                "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")
        for sc in todo:
            af = trim + (f",atempo={tempo}" if abs(tempo - 1) > 1e-3 else "")
            subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", str(assets / f"raw_{sc['id']}.wav"),
                                   "-af", af, "-ar", "48000", "-b:a", "192k", str(assets / f"scene_{sc['id']}.mp3")])
            cache[sc["id"]] = key(sc)
            (assets / f"heard_{sc['id']}.json").unlink(missing_ok=True)
        cache_f.write_text(json.dumps(cache), encoding="utf-8")

    t, out = 0.0, []
    for sc in scenes:
        mp3 = assets / f"scene_{sc['id']}.mp3"
        hf = assets / f"heard_{sc['id']}.json"
        if hf.exists():
            heard = json.loads(hf.read_text(encoding="utf-8"))
        else:
            heard = transcribe(mp3)
            hf.write_text(json.dumps(heard, ensure_ascii=False), encoding="utf-8")
        speech = probe(mp3)
        dur = round(speech + GAP, 3)
        out.append({"id": sc["id"], "start": round(t, 3), "duration": dur, "speech": speech,
                    "words": align(sc["text"], heard, t)})
        t += dur
    total = round(t + 0.6, 3)
    out[-1]["duration"] = round(total - out[-1]["start"], 3)  # cảnh cuối kéo tới hết

    inputs, filters = [], []
    for i, sc in enumerate(out):
        inputs += ["-i", str(assets / f"scene_{sc['id']}.mp3")]
        ms = int(sc["start"] * 1000)
        filters.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
    mix = "".join(f"[a{i}]" for i in range(len(out)))
    filters.append(f"{mix}amix=inputs={len(out)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur={total}[out]")
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                           "-map", "[out]", "-ar", "48000", "-b:a", "192k", str(assets / "narration.mp3")])
    timing = {"total": total, "scenes": out}
    (lesson_dir / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
    return timing
