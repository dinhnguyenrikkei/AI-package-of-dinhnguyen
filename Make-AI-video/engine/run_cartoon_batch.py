"""Resumable batch pipeline for upgrading Tin học Grades 3-8 to tin-hoc-cartoon.

Tracks persistent state in BATCH_STATE.json and BATCH_PROGRESS.md so work can pause
or resume across context windows cleanly.

Usage:
  python engine/run_cartoon_batch.py status
  python engine/run_cartoon_batch.py voice --grade 3
  python engine/run_cartoon_batch.py scaffold --grade 3
  python engine/run_cartoon_batch.py sheets --lesson Lop_3/Bai_01_Thong_tin_va_quyet_dinh ...
  python engine/run_cartoon_batch.py render --grade 3
  python engine/run_cartoon_batch.py build --lesson Lop_X/Bai_NN_...
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ENGINE = Path(__file__).resolve().parent
MAKE_ROOT = ENGINE.parent
AI_ROOT = MAKE_ROOT.parent
ROOT = MAKE_ROOT / "Tin_hoc"

_user_skill = Path.home() / ".gemini" / "config" / "skills" / "tin-hoc-cartoon"
SKILL = _user_skill if _user_skill.exists() else (AI_ROOT / "Skills" / "tin-hoc-cartoon")
LEMO = AI_ROOT / "Repos" / "lemo-opuscar"
_win_bash = Path(r"C:\Program Files\Git\bin\bash.exe")
GIT_BASH = _win_bash if _win_bash.exists() else Path(shutil.which("bash") or "bash")
VOICES = MAKE_ROOT / "voices"
VIENEU_PY = AI_ROOT / "Repos" / "html-video" / "vieneu" / ".venv" / "Scripts" / "python.exe"
LEMO_PY = LEMO / ".venv" / "Scripts" / "python.exe"

STATE_FILE = ROOT / "BATCH_STATE.json"
PROGRESS_FILE = ROOT / "BATCH_PROGRESS.md"

sys.path.insert(0, str(ENGINE))
import audio as audio_mod  # noqa: E402

DIGITS = dict(zip("0123456789", ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]))  # chữ số đứng lẻ
BESPOKE_KEEP = set()  # 12/2026: every lesson uses the shared director (title/sheet/countdown template)


def rel_key(d: Path) -> str:
    return f"{d.parent.name}/{d.name}"


def all_lessons(grade: int = None):
    grades = [f"Lop_{grade}"] if grade else [f"Lop_{g}" for g in range(3, 9)]
    out = []
    for g in grades:
        gp = ROOT / g
        if not gp.exists():
            continue
        for d in sorted(gp.iterdir()):
            if d.is_dir() and (d / "lesson.json").exists():
                out.append(d)
    return out


def filter_pronounce(extra: dict) -> dict:
    """Keep cell ranges, shortcuts, symbols & acronyms; let VieNeu v3 pronounce normal English words naturally."""
    if not extra:
        return {}
    kept = {}
    for k, v in extra.items():
        if re.search(r"[0-9.:=@+]", k) or (k.isupper() and len(k) <= 4) or len(k) == 1 or k in ("Ctrl", "Shift", "Tab"):
            kept[k] = v
    return kept


def win_to_bash(p: Path) -> str:
    s = str(p).replace("\\", "/")
    if len(s) >= 2 and s[1] == ":":
        s = f"/{s[0].lower()}{s[2:]}"
    return s


def load_state() -> dict:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    return {"lessons": {}, "updated_at": ""}


def sync_and_write_progress(state: dict):
    lessons = all_lessons()
    counts = {"total": len(lessons), "voice": 0, "rendered": 0, "verified": 0, "old_deleted": 0}
    by_grade = {}

    for d in lessons:
        k = rel_key(d)
        cdir = d / "cartoon"
        st = state["lessons"].get(k, {})
        voice_ok = (d / "assets" / ".clone_v2_done").exists() or k in BESPOKE_KEEP
        f16 = cdir / "film_16x9.mp4"
        f9 = cdir / "film_9x16.mp4"
        rend_ok = f16.exists() and f9.exists() and f16.stat().st_size > 50_000 and f9.stat().st_size > 50_000
        old_del = not (d / "video.mp4").exists()

        st["voice"] = "done" if voice_ok else st.get("voice", "pending")
        st["scaffold"] = "done" if (cdir / "film.js").exists() else "pending"
        st["rendered"] = "done" if rend_ok else st.get("rendered", "pending")
        if k in BESPOKE_KEEP and rend_ok:
            st["verified"] = "done"
        elif not rend_ok:
            st["verified"] = "pending"
        else:
            st["verified"] = st.get("verified", "pending")
        st["old_deleted"] = "done" if old_del else "pending"
        state["lessons"][k] = st

        counts["voice"] += int(st["voice"] == "done")
        counts["rendered"] += int(st["rendered"] == "done")
        counts["verified"] += int(st["verified"] == "done")
        counts["old_deleted"] += int(st["old_deleted"] == "done")
        g = d.parent.name
        bg = by_grade.setdefault(g, {"total": 0, "voice": 0, "verified": 0, "old_deleted": 0})
        bg["total"] += 1
        bg["voice"] += int(st["voice"] == "done")
        bg["verified"] += int(st["verified"] == "done")
        bg["old_deleted"] += int(st["old_deleted"] == "done")

    state["updated_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
    ROOT.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

    lines = [
        "# Tin Hoc Cartoon Batch Progress",
        f"Updated: `{state['updated_at']}`",
        "",
        f"**Overall:** `{counts['verified']}/{counts['total']}` verified, `{counts['voice']}/{counts['total']}` cloned voices, `{counts['old_deleted']}/{counts['total']}` old `video.mp4` removed.",
        "",
        "| Lớp | Tổng bài | Voice v2 | Đã render & verify | Đã xóa `video.mp4` cũ |",
        "|---|---:|---:|---:|---:|",
    ]
    for g, bg in sorted(by_grade.items()):
        lines.append(f"| `{g}` | {bg['total']} | {bg['voice']} | {bg['verified']} | {bg['old_deleted']} |")

    pending = [rel_key(d) for d in lessons if state["lessons"][rel_key(d)]["verified"] != "done"]
    if pending:
        lines += ["", "## Next Pending Lessons", *(f"- `{p}`" for p in pending[:20])]
        if len(pending) > 20:
            lines.append(f"- ... ({len(pending) - 20} more)")
    PROGRESS_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return counts


def step_voice(lessons: list[Path], force: bool = False):
    todo_items = []
    todo_meta = []
    for d in lessons:
        k = rel_key(d)
        if k in BESPOKE_KEEP and not force:
            continue
        assets = d / "assets"
        assets.mkdir(exist_ok=True)
        flag = assets / ".clone_v2_done"
        if flag.exists() and not force:
            continue
        lj = json.loads((d / "lesson.json").read_text(encoding="utf-8"))
        extra = {**DIGITS, **lj.get("pronounce", {})}  # rewritten lessons declare only what VieNeu misreads
        for old in [*assets.glob("scene_*.mp3"), *(d / "cartoon" / "assets").glob("scene_*.mp3")]:
            old.unlink()  # stale clips of renamed/removed scenes would otherwise linger
        for sc in lj["scenes"]:
            raw_wav = assets / f"raw_{sc['id']}.wav"
            txt = audio_mod.normalize_for_tts(sc["text"], extra)
            todo_items.append({"text": txt, "out": str(raw_wav)})
            todo_meta.append((d, lj, sc, raw_wav))
            if sc.get("answer_text"):  # quiz: answer is voiced separately, after a 3 s countdown pause
                todo_items.append({"text": audio_mod.normalize_for_tts(sc["answer_text"], extra),
                                   "out": str(assets / f"raw_{sc['id']}_ans.wav")})

    if todo_items:
        jobs_path = ROOT / f"_batch_vieneu_jobs_{os.getpid()}.json"  # per-process, like _tmp_run
        jobs_path.write_text(json.dumps({"ref": str(audio_mod.DEFAULT_REF), "items": todo_items}, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"[voice] Synthesizing {len(todo_items)} scenes in single VieNeu load...", flush=True)
        subprocess.check_call([str(VIENEU_PY), str(VOICES / "vieneu_synth.py"), str(jobs_path)])
        jobs_path.unlink(missing_ok=True)

    trim = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")

    lessons_to_finish = {m[0] for m in todo_meta}
    for d in sorted(lessons_to_finish):
        assets = d / "assets"
        lj = json.loads((d / "lesson.json").read_text(encoding="utf-8"))
        t, out = 0.0, []
        inputs, filters = [], []
        for i, sc in enumerate(lj["scenes"]):
            raw_wav = assets / f"raw_{sc['id']}.wav"
            mp3 = assets / f"scene_{sc['id']}.mp3"
            pause = None
            if sc.get("answer_text"):
                ans_wav = assets / f"raw_{sc['id']}_ans.wav"
                q_mp3, a_mp3 = assets / f"q_{sc['id']}.mp3", assets / f"a_{sc['id']}.mp3"
                for src, dst in ((raw_wav, q_mp3), (ans_wav, a_mp3)):
                    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
                                           "-af", trim, "-ar", "48000", "-b:a", "192k", str(dst)])
                    src.unlink(missing_ok=True)
                q_len = audio_mod.probe(q_mp3) + 0.3
                subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", str(q_mp3), "-i", str(a_mp3),
                                       "-filter_complex", f"[0:a]apad=whole_dur={q_len + 3.0}[q];[q][1:a]concat=n=2:v=0:a=1[o]",
                                       "-map", "[o]", "-ar", "48000", "-b:a", "192k", str(mp3)])
                pause = [round(t + q_len, 3), round(t + q_len + 3.0, 3)]
                # Align each half on its own clip: whisper over the 3 s silence misplaces words.
                words = (audio_mod.align(sc["text"], audio_mod.transcribe(q_mp3), t) +
                         audio_mod.align(sc["answer_text"], audio_mod.transcribe(a_mp3), pause[1]))
                q_mp3.unlink(missing_ok=True); a_mp3.unlink(missing_ok=True)
            else:
                subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_wav),
                                       "-af", trim, "-ar", "48000", "-b:a", "192k", str(mp3)])
                raw_wav.unlink(missing_ok=True)
                words = audio_mod.align(sc["text"], audio_mod.transcribe(mp3), t)
            speech = audio_mod.probe(mp3)
            dur = round(speech + audio_mod.GAP, 3)
            out.append({"id": sc["id"], "start": round(t, 3), "duration": dur, "speech": speech, "words": words})
            if pause:
                out[-1]["pause"] = pause
            inputs += ["-i", str(mp3)]
            ms = int(t * 1000)
            filters.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
            t += dur
        total = round(t + 0.6, 3)
        out[-1]["duration"] = round(total - out[-1]["start"], 3)
        mix = "".join(f"[a{i}]" for i in range(len(out)))
        filters.append(f"{mix}amix=inputs={len(out)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur={total}[out]")
        subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                               "-map", "[out]", "-ar", "48000", "-b:a", "192k", str(assets / "narration.mp3")])
        timing = {"total": total, "scenes": out}
        (d / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
        (assets / ".clone_v2_done").write_text("user_clone v3 tempo=1.0\n", encoding="utf-8")
        if (d / "cartoon").exists():
            shutil.copy2(d / "timing.json", d / "cartoon" / "timing.json")
            c_assets = d / "cartoon" / "assets"
            c_assets.mkdir(parents=True, exist_ok=True)
            for mp3 in assets.glob("scene_*.mp3"):
                shutil.copy2(mp3, c_assets / mp3.name)
        print(f"  [voice OK] {rel_key(d)} ({total:.2f}s)", flush=True)


def step_scaffold(lessons: list[Path]):
    for d in lessons:
        k = rel_key(d)
        if k in BESPOKE_KEEP:
            continue
        lj = json.loads((d / "lesson.json").read_text(encoding="utf-8"))
        cdir = d / "cartoon"
        cdir.mkdir(exist_ok=True)

        fonts_dst = cdir / "fonts"
        if not fonts_dst.exists():
            shutil.copytree(SKILL / "assets" / "fonts", fonts_dst, dirs_exist_ok=True)
        for src_name, dst_name in [
            ("cartoon_kit.js", "cartoon_kit.js"),
            ("cartoon_props.js", "cartoon_props.js"),
            ("cartoon_director.js", "cartoon_director.js"),
            ("mix_tin_hoc.py", "mix.py"),
        ]:
            shutil.copy2(SKILL / "scripts" / src_name, cdir / dst_name)

        shutil.copy2(d / "timing.json", cdir / "timing.json")
        c_assets = cdir / "assets"
        c_assets.mkdir(exist_ok=True)
        for mp3 in (d / "assets").glob("scene_*.mp3"):
            shutil.copy2(mp3, c_assets / mp3.name)

        bg = "#FFF9EE" if lj.get("grade", 3) <= 5 else "#F7F9FE"
        html = f"""<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>{lj.get('title', 'Tin hoc')} — Tin học {lj.get('grade', '')}</title>
  <link rel="stylesheet" href="fonts/fonts.css" />
  <style>
    html, body {{ margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: {bg}; }}
    canvas {{ display: block; width: 100vw; height: 100vh; }}
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <script type="module" src="film.js"></script>
</body>
</html>
"""
        (cdir / "index.html").write_text(html, encoding="utf-8")
        film_js = (
            "import { startCartoonFilm } from './cartoon_director.js';\n"
            f"const LESSON = {json.dumps(lj, ensure_ascii=False)};\n"
            "await startCartoonFilm(LESSON);\n"
        )
        (cdir / "film.js").write_text(film_js, encoding="utf-8")
        print(f"  [scaffold OK] {k}", flush=True)


def run_bash_script(script_text: str):
    tmp = ROOT / f"_tmp_run_{os.getpid()}.sh"  # per-process: parallel workers must not share it
    tmp.write_bytes(script_text.encode("utf-8"))
    try:
        subprocess.check_call([str(GIT_BASH), "-l", win_to_bash(tmp)])
    finally:
        tmp.unlink(missing_ok=True)


def step_sheets(lessons: list[Path]):
    lemo_b = win_to_bash(LEMO)
    cmds = ["set -euo pipefail", f'cd "{lemo_b}"', f'export LIB="{lemo_b}"']
    for d in lessons:
        cdir = d / "cartoon"
        pb = win_to_bash(cdir)
        dur = float(json.loads((cdir / "timing.json").read_text(encoding="utf-8"))["total"])
        step = max(2.0, round((dur - 1.5) / 11.0, 2))
        rng = f"1:{dur - 0.5:.1f}:{step}"
        cmds += [
            f'echo "=== SHEETS: {rel_key(d)} ==="',
            f'node core/render/events.mjs "{pb}" --size 1920x1080',
            f'node core/render/readcheck.mjs "{pb}" --size 1920x1080',
            f'node core/render/readcheck.mjs "{pb}" --size 1080x1920',
            f'node core/render/still.mjs "{pb}" --size 1920x1080 --range "{rng}" --out "{pb}/stills_16x9"',
            f'.venv/Scripts/python.exe core/render/sheet.py "{pb}/sheet_16x9.jpg" "{pb}"/stills_16x9/t_*.jpg --cols 4 --w 480',
            f'node core/render/still.mjs "{pb}" --size 1080x1920 --range "{rng}" --out "{pb}/stills_9x16"',
            f'.venv/Scripts/python.exe core/render/sheet.py "{pb}/sheet_9x16.jpg" "{pb}"/stills_9x16/t_*.jpg --cols 4 --w 360',
            f'rm -rf "{pb}/stills_16x9" "{pb}/stills_9x16"',
        ]
    run_bash_script("\n".join(cmds) + "\n")


def verify_mp4(path: Path, exp_w: int, exp_h: int):
    info = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "stream=codec_type,codec_name,width,height,nb_frames,sample_rate",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1", str(path)
    ], text=True)
    assert f"width={exp_w}" in info and f"height={exp_h}" in info, f"Bad dims on {path}: {info}"
    assert "codec_name=h264" in info and "codec_name=aac" in info, f"Bad codecs on {path}: {info}"
    bd = subprocess.run([
        "ffmpeg", "-hide_banner", "-i", str(path), "-vf", "blackdetect=d=0.2:pic_th=0.98", "-an", "-f", "null", "-"
    ], capture_output=True, text=True)
    assert "blackdetect" not in bd.stderr, f"Black frames in {path}: {bd.stderr[-300:]}"


def step_render(lessons: list[Path], state: dict, delete_old: bool = True):
    lemo_b = win_to_bash(LEMO)
    for d in lessons:
        k = rel_key(d)
        cdir = d / "cartoon"
        f16 = cdir / "film_16x9.mp4"
        f9 = cdir / "film_9x16.mp4"
        st = state["lessons"].get(k, {})

        if st.get("verified") == "done" and f16.exists() and f9.exists():
            if delete_old and (d / "video.mp4").exists():
                (d / "video.mp4").unlink()
                sync_and_write_progress(state)
            print(f"  [skip done] {k}", flush=True)
            continue

        if not (cdir / "film.js").exists():
            step_scaffold([d])

        pb = win_to_bash(cdir)
        script = "\n".join([
            "set -euo pipefail",
            f'cd "{lemo_b}"',
            f'export LIB="{lemo_b}"',
            f'echo "=== RENDER {k} ==="',
            f'node core/render/events.mjs "{pb}" --size 1920x1080',
            f'node core/render/readcheck.mjs "{pb}" --size 1920x1080',
            f'node core/render/readcheck.mjs "{pb}" --size 1080x1920',
            f'.venv/Scripts/python.exe "{pb}/mix.py"',
            f'node core/render/video.mjs "{pb}" --size 1920x1080 --fps 24 --workers 4 --out "{pb}/out/video_16x9.mp4"',
            f'node core/render/video.mjs "{pb}" --size 1080x1920 --fps 24 --workers 4 --out "{pb}/out/video_9x16.mp4"',
            f'sh core/render/mux.sh "{pb}/out/video_16x9.mp4" "{pb}/out/mix.wav" "{pb}/film_16x9.mp4" 24 0',
            f'sh core/render/mux.sh "{pb}/out/video_9x16.mp4" "{pb}/out/mix.wav" "{pb}/film_9x16.mp4" 24 0',
        ]) + "\n"
        run_bash_script(script)

        verify_mp4(f16, 1920, 1080)
        verify_mp4(f9, 1080, 1920)
        shutil.rmtree(cdir / "out", ignore_errors=True)
        shutil.rmtree(cdir / "stills_16x9", ignore_errors=True)
        shutil.rmtree(cdir / "stills_9x16", ignore_errors=True)

        state["lessons"].setdefault(k, {})["verified"] = "done"
        if delete_old and (d / "video.mp4").exists():
            (d / "video.mp4").unlink()
        counts = sync_and_write_progress(state)
        print(f"  [VERIFIED & CLEANED] {k} ({counts['verified']}/{counts['total']})", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["status", "voice", "scaffold", "sheets", "render", "build", "cleanup-approved"])
    ap.add_argument("--grade", type=int, default=None)
    ap.add_argument("--lesson", nargs="*", default=[])
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-delete-old", action="store_true")
    args = ap.parse_args()

    state = load_state()
    if args.lesson:
        lessons = [ROOT / x for x in args.lesson]
    else:
        lessons = all_lessons(args.grade)

    if args.cmd == "status":
        c = sync_and_write_progress(state)
        print(json.dumps(c, indent=2))
    elif args.cmd == "voice":
        step_voice(lessons, force=args.force)
        sync_and_write_progress(state)
    elif args.cmd == "scaffold":
        step_scaffold(lessons)
        sync_and_write_progress(state)
    elif args.cmd == "sheets":
        step_sheets(lessons)
    elif args.cmd == "build":  # rewritten lessons: fresh voice -> scaffold -> render (overwrites old films)
        step_voice(lessons, force=True)
        step_scaffold(lessons)
        for d in lessons:
            state["lessons"].setdefault(rel_key(d), {})["verified"] = "pending"
        step_render(lessons, state)
    elif args.cmd == "render":
        step_render(lessons, state, delete_old=not args.no_delete_old)
    elif args.cmd == "cleanup-approved":
        for k in BESPOKE_KEEP:
            d = ROOT / k
            f16, f9 = d / "cartoon" / "film_16x9.mp4", d / "cartoon" / "film_9x16.mp4"
            if f16.exists() and f9.exists():
                verify_mp4(f16, 1920, 1080)
                verify_mp4(f9, 1080, 1920)
                shutil.rmtree(d / "cartoon" / "out", ignore_errors=True)
                (d / "video.mp4").unlink(missing_ok=True)
                print(f"[cleanup-approved OK] {k}")
        sync_and_write_progress(state)


if __name__ == "__main__":
    main()
