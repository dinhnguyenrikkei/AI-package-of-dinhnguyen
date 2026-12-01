"""Tạo Tin_hoc/README.md: mục lục video bài học theo lớp, trạng thái render. Chạy: python index.py"""
import json
from pathlib import Path

ROOT = Path(r"D:\AI\Make-AI-video\Tin_hoc")
lines = ["# Video bài giảng Tin học (lớp 3–8, SGK Kết nối tri thức)", "",
         "Mỗi thư mục bài có `lesson.json` (kịch bản), `video.mp4` (video dọc 9:16), `preview.jpg` (ảnh xem trước).", "",
         "Render các bài chưa có video (chạy lại lúc nào cũng được, bài đã xong sẽ bỏ qua):", "",
         "```powershell", "cd D:\\AI\\Make-AI-video\\engine; python batch.py 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16", "```", ""]
done = total = 0
for g in range(3, 10):
    d = ROOT / f"Lop_{g}"
    if not d.exists():
        continue
    lines += [f"## Lớp {g}", "", "| Bài | Tên bài | Thời lượng | Video |", "|---|---|---|---|"]
    for b in sorted(d.glob("Bai_*")):
        lj = b / "lesson.json"
        if not lj.exists():
            continue
        L = json.loads(lj.read_text(encoding="utf-8"))
        total += 1
        mp4 = b / "video.mp4"
        dur = ""
        tj = b / "timing.json"
        if tj.exists():
            dur = f'{json.loads(tj.read_text(encoding="utf-8"))["total"]:.0f} giây'
        ok = mp4.exists() and mp4.stat().st_mtime > lj.stat().st_mtime
        done += ok
        link = f"[video.mp4](Lop_{g}/{b.name}/video.mp4)" if ok else "chưa render"
        lines.append(f'| {L["lesson"]} | {L["title"]} | {dur} | {link} |')
    lines.append("")
lines.insert(2, f"**Tiến độ: {done}/{total} video đã render.**\n")
(ROOT / "README.md").write_text("\n".join(lines), encoding="utf-8")
print(f"{done}/{total}")
