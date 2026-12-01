"""Render lần lượt nhiều bài: python batch.py 2 3   (= Bài 2 rồi Bài 3 của lớp 3→9)

Bỏ qua bài đã có video.mp4 mới hơn lesson.json. Ghi tóm tắt vào Tin_hoc/_batch_log.txt.
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(r"D:\AI\Make-AI-video\Tin_hoc")
ENGINE = Path(__file__).parent


def main():
    lessons = [int(x) for x in sys.argv[1:]] or [1]
    log = ROOT / "_batch_log.txt"
    for b in lessons:
        for g in range(3, 10):
            for d in sorted((ROOT / f"Lop_{g}").glob(f"Bai_{b:02d}_*")):
                lj, mp4 = d / "lesson.json", d / "video.mp4"
                if not lj.exists() or (mp4.exists() and mp4.stat().st_mtime > lj.stat().st_mtime):
                    continue
                r = subprocess.run([sys.executable, str(ENGINE / "make.py"), str(d), "--render"], cwd=ENGINE,
                                   capture_output=True, text=True, encoding="utf-8", errors="replace")
                lines = [ln for ln in (r.stdout + r.stderr).splitlines()
                         if ln.startswith(("[", "lint", "render", "  [!]", "Traceback", "  ")) or "Error" in ln]
                msg = "\n".join(lines[-12:])
                print(msg, flush=True)
                with log.open("a", encoding="utf-8") as f:
                    f.write(msg + "\n")


main()
