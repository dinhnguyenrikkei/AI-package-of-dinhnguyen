"""Làm trọn một video bài học: python make.py <thư-mục-bài> [--render] [--force-audio] [--no-snap]

Thư mục bài chứa lesson.json. Các bước: dựng dự án HyperFrames -> giọng clone + mốc từ -> index.html
-> lint/validate -> ảnh xem trước preview.jpg (giữa mỗi cảnh) -> (tùy chọn) render <thư-mục>/video.mp4
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import audio  # noqa: E402
import build  # noqa: E402

ENGINE = Path(__file__).parent
HF = ["npx.cmd", "--yes", "hyperframes@0.10.2"]


def setup(d: Path, lesson: dict):
    slug = d.name
    (d / "assets" / "fonts").mkdir(parents=True, exist_ok=True)
    for f in (ENGINE / "fonts").glob("*.woff2"):
        tgt = d / "assets" / "fonts" / f.name
        if not tgt.exists():
            shutil.copy(f, tgt)
    (d / "hyperframes.json").write_text(json.dumps({
        "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
        "registry": "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
        "paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"},
        "media": {"autoProxy": True}}, indent=2), encoding="utf-8")
    (d / "meta.json").write_text(json.dumps({"id": slug, "name": slug}, indent=2), encoding="utf-8")
    (d / "package.json").write_text(json.dumps({"name": slug.lower(), "private": True, "type": "module", "scripts": {
        "dev": "npx --yes hyperframes@0.10.2 preview", "render": "npx --yes hyperframes@0.10.2 render"}}, indent=2),
        encoding="utf-8")


def run(cmd, d, timeout=900):
    r = subprocess.run(cmd, cwd=d, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def main():
    d = Path(sys.argv[1]).resolve()
    flags = set(sys.argv[2:])
    lesson = json.loads((d / "lesson.json").read_text(encoding="utf-8"))
    setup(d, lesson)
    timing = audio.run(d, lesson, force="--force-audio" in flags)
    ncap = build.build(d, lesson, timing)
    print(f"[{d.name}] {timing['total']:.1f}s, {len(timing['scenes'])} cảnh, {ncap} cụm phụ đề")

    code, out = run(HF + ["lint"], d)
    errs = [ln for ln in out.splitlines() if "✗" in ln]
    print("lint:", "OK" if not errs else "\n".join(errs))
    code, out = run(HF + ["validate"], d)
    bad = [ln.strip() for ln in out.splitlines()
           if "error" in ln.lower() and "0 error" not in ln.lower() and "no console errors" not in ln.lower()]
    contrast = [ln.strip() for ln in out.splitlines() if ln.strip().startswith("·")]
    print("validate:", "OK" if not bad else "\n".join(bad[:5]), f"| contrast warn: {len(contrast)}", *contrast[:3], sep="\n  ")

    if "--no-snap" not in flags:
        ts = ",".join(f"{s['start'] + min(s['duration'] * 0.85, s['duration'] - 0.4):.2f}" for s in timing["scenes"])
        code, out = run(HF + ["snapshot", "--at", ts], d)
        sheet = [ln.strip().split(" (")[0] for ln in out.splitlines() if "contact-sheet" in ln]
        if sheet and Path(sheet[-1]).exists():
            shutil.copy(sheet[-1], d / "preview.jpg")
            print("preview:", d / "preview.jpg")
        else:
            print("snapshot lỗi:", out[-400:])

    if "--render" in flags:
        out_mp4 = d / "video.mp4"
        code, out = run(HF + ["render", "--quality", "high", "--output", str(out_mp4)], d, timeout=1800)
        if code == 0 and out_mp4.exists():
            print(f"render OK: {out_mp4} ({out_mp4.stat().st_size / 1e6:.1f} MB)")
        else:
            print("render LỖI:", out[-800:])


main()
