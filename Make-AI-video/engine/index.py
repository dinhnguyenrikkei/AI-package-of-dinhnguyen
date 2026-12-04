"""Tạo Tin_hoc/README.md: mục lục video bài học theo lớp, trạng thái render. Chạy: python index.py"""
import json
from pathlib import Path

ROOT = Path(r"D:\AI\Make-AI-video\Tin_hoc")
lines = ["# Video bài giảng Tin học (lớp 3–8, SGK Kết nối tri thức)", "",
         "Mỗi thư mục bài có `lesson.json` (kịch bản) và `cartoon/`: `film_9x16.mp4` (dọc, Shorts/TikTok) và `film_16x9.mp4` (ngang, chiếu trên lớp).", "",
         "Render lại (bài đã xác minh sẽ bỏ qua; quy trình ở skill `tin-hoc-cartoon`):", "",
         "```powershell", "cd D:\\AI\\Make-AI-video\\Tin_hoc; python run_cartoon_batch.py scaffold; python run_cartoon_batch.py render", "```", ""]
done = total = 0
for g in range(3, 13):
    d = ROOT / f"Lop_{g}"
    if not d.exists():
        continue
    lines += [f"## Lớp {g}", "", "| Bài | Tên bài | Thời lượng | Dọc 9:16 | Ngang 16:9 |", "|---|---|---|---|---|"]
    for b in sorted(d.glob("Bai_*")):
        lj = b / "lesson.json"
        if not lj.exists():
            continue
        L = json.loads(lj.read_text(encoding="utf-8"))
        total += 1
        mp4 = b / "cartoon" / "film_9x16.mp4"
        dur = ""
        tj = b / "timing.json"
        if tj.exists():
            dur = f'{json.loads(tj.read_text(encoding="utf-8"))["total"]:.0f} giây'
        ok = mp4.exists() and mp4.stat().st_mtime > lj.stat().st_mtime
        done += ok
        c = f"Lop_{g}/{b.name}/cartoon"
        link = f"[film_9x16.mp4]({c}/film_9x16.mp4) | [film_16x9.mp4]({c}/film_16x9.mp4)" if ok else "chưa render | chưa render"
        lines.append(f'| {L["lesson"]} | {L["title"]} | {dur} | {link} |')
    lines.append("")
lines.insert(2, f"**Tiến độ: {done}/{total} video đã render.**\n")
(ROOT / "README.md").write_text("\n".join(lines), encoding="utf-8")
print(f"{done}/{total}")
