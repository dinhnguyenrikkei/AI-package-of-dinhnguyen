"""Generate Vietnamese cloned voiceover (VieNeu-TTS v3) + Whisper word timings for Lemo-Opuscar.

Usage:
  python vn_voice.py <lines.json> <voices_dir> [--ref <wav>] [--tempo 0.88]

Input lines.json (either list or {"ref": ..., "tempo": ..., "lines": [...]}):
  [{"id": "s1", "text": "Xin chào các bạn!", "say": "xin chào các bạn", "tempo": 0.88}, ...]
  - "say" (optional): phonetic/lowercase text sent to VieNeu (keeps "text" clean for subtitles/ASR).
  - "asr" (optional): expected Whisper text override if needed.

Outputs in <voices_dir>:
  - <id>.wav       (24 kHz mono, silence-trimmed, tempo-adjusted)
  - dur.json       ({id: duration_sec} — Lemo-Opuscar native contract)
  - words.json     ({id: [{"w": word, "t": local_sec, "d": dur_sec}, ...]})
"""
import difflib
import json
import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

VOICES_DIR = Path(r"D:\AI\Make-AI-video\voices")
VIENEU_PY = Path(r"D:\AI\Repos\html-video\vieneu\.venv\Scripts\python.exe")
VIENEU_SCRIPT = VOICES_DIR / "vieneu_synth.py"
REFS = {
    "default": VOICES_DIR / "giong-trung-am-ap" / "ref_tu-nhien.wav",
    "tu-nhien": VOICES_DIR / "giong-trung-am-ap" / "ref_tu-nhien.wav",
    "tvc": VOICES_DIR / "giong-trung-am-ap" / "ref_tvc.wav",
    "soi-noi": VOICES_DIR / "giong-trung-am-ap" / "ref_soi-noi.wav",
    "ke-chuyen": VOICES_DIR / "giong-trung-am-ap" / "ref_ke-chuyen.wav",
}

PRONOUNCE = {
    "%": " phần trăm",
    "km/h": "ki lô mét một giờ",
    "SGK": "sách giáo khoa",
    "THCS": "trung học cơ sở",
    "THPT": "trung học phổ thông",
}


def normalize_for_tts(text: str) -> str:
    for k in sorted(PRONOUNCE, key=len, reverse=True):
        text = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", PRONOUNCE[k], text)
    return re.sub(r"\s+", " ", text).strip()


def tok(w: str) -> str:
    return re.sub(r"[^\w]", "", unicodedata.normalize("NFC", w.lower()))


def probe(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ])
    return float(out.strip())


def align(script_text: str, heard: list[dict]) -> list[dict]:
    words = script_text.split()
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
    return [
        {"w": re.sub(r'^["“(]+|["”).,!?;:…]+$', "", w), "t": round(t, 3), "d": round(d, 3)}
        for w, (t, d) in zip(words, times)
    ]


def main():
    if len(sys.argv) < 3:
        print("usage: python vn_voice.py <lines.json> <voices_dir> [--ref <name_or_wav>] [--tempo 0.88]")
        sys.exit(2)

    lines_path = Path(sys.argv[1]).resolve()
    out_dir = Path(sys.argv[2]).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_dir = out_dir / ".raw"
    raw_dir.mkdir(exist_ok=True)

    args = sys.argv[3:]
    cli_ref = args[args.index("--ref") + 1] if "--ref" in args else None
    cli_tempo = float(args[args.index("--tempo") + 1]) if "--tempo" in args else None

    data = json.loads(lines_path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        lines = data
        cfg_ref, cfg_tempo = "default", 1.0
    else:
        lines = data["lines"]
        cfg_ref = data.get("ref", "default")
        cfg_tempo = float(data.get("tempo", 1.0))

    ref_key = cli_ref or cfg_ref
    ref_wav = REFS.get(ref_key, Path(ref_key))
    default_tempo = cli_tempo if cli_tempo is not None else cfg_tempo

    jobs = {
        "ref": str(ref_wav),
        "items": [
            {
                "text": normalize_for_tts(ln.get("say") or ln["text"]),
                "out": str(raw_dir / f"{ln['id']}.wav"),
            }
            for ln in lines
        ],
    }
    jobs_file = raw_dir / "vieneu_jobs.json"
    jobs_file.write_text(json.dumps(jobs, ensure_ascii=False, indent=1), encoding="utf-8")
    subprocess.check_call([str(VIENEU_PY), str(VIENEU_SCRIPT), str(jobs_file)])

    trim = (
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,"
        "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse"
    )
    durs = {}
    wav_paths = []
    for ln in lines:
        raw_wav = raw_dir / f"{ln['id']}.wav"
        out_wav = out_dir / f"{ln['id']}.wav"
        tp = float(ln.get("tempo", default_tempo))
        af = trim if abs(tp - 1.0) < 1e-3 else f"{trim},atempo={tp}"
        subprocess.check_call([
            "ffmpeg", "-v", "error", "-y", "-i", str(raw_wav),
            "-af", af, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(out_wav)
        ])
        durs[ln["id"]] = round(probe(out_wav), 3)
        wav_paths.append(out_wav)

    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    words_out = {}
    for ln, wp in zip(lines, wav_paths):
        segs, _ = model.transcribe(str(wp), language="vi", word_timestamps=True)
        heard = [{"w": w.word.strip(), "t": w.start, "d": w.end - w.start} for s in segs for w in s.words]
        words_out[ln["id"]] = align(ln.get("asr") or ln["text"], heard)

    (out_dir / "dur.json").write_text(json.dumps(durs, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "words.json").write_text(json.dumps(words_out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {len(lines)} Vietnamese lines -> {out_dir} (total speech: {sum(durs.values()):.2f}s)")


if __name__ == "__main__":
    main()
