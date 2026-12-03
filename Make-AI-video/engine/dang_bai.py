"""Bộ đăng bài cho công cụ hẹn giờ có sẵn (YouTube Studio, TikTok Studio, Meta Business Suite).

Chạy: python dang_bai.py [--start 2026-12-03] [--gio 19:30] [--moi-ngay 1]
Tạo D:\\AI\\Make-AI-video\\Dang_bai\\:
  anh_bia\\Lop_X_Bai_NN_doc.jpg / _ngang.jpg   (khung đầu = thẻ tên bài)
  lich_dang.xlsx                               (ngày giờ, tệp, tiêu đề, mô tả, hashtag, cột đánh dấu đã đăng)
Thứ tự đăng: Bài 1 của lớp 3→8, rồi Bài 2… (quy ước của người dùng).
"""
import argparse
import datetime as dt
import json
import re
import subprocess
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo

ROOT = Path(r"D:\AI\Make-AI-video\Tin_hoc")
OUT = Path(r"D:\AI\Make-AI-video\Dang_bai")
TOPIC_TAGS = [  # (từ khoá trong tên bài/lời đọc, hashtag chủ đề)
    ("bảng tính", "#excel"), ("biểu đồ", "#excel"), ("trình chiếu", "#powerpoint"), ("trang chiếu", "#powerpoint"),
    ("soạn thảo", "#word"), ("văn bản", "#word"), ("scratch", "#scratch"), ("lập trình", "#laptrinh"),
    ("thuật toán", "#thuattoan"), ("internet", "#internet"), ("an toàn", "#antoanmang"), ("bàn phím", "#gophim"),
    ("thư mục", "#quanlitep"), ("đồ hoạ", "#dohoa"), ("đồ họa", "#dohoa"), ("bản quyền", "#banquyen"),
]


def clean(s: str) -> str:
    """Bỏ cú pháp nhấn màu *chữ*, giữ dấu nhân (\\* hoặc * đứng lẻ) — giống cleanText() của bộ dựng."""
    s = str(s).replace("\\*", "\x01")
    s = re.sub(r"\*(?=\S)([^*]*?\S)\*", r"\1", s)
    return s.replace("\x01", "*").strip()


def lessons():
    out = []
    for g in range(3, 9):
        for d in sorted((ROOT / f"Lop_{g}").glob("Bai_*")):
            if (d / "lesson.json").exists():
                out.append((int(d.name[4:6]), g, d))
    return [(g, d) for _, g, d in sorted(out)]  # Bài 1 các lớp, rồi Bài 2…


def thumb(src: Path, dst: Path, portrait: bool):
    """Frame 0 (title card). The caption pill is already on screen there, so paint over it with an
    empty background band copied from just above (9:16 caption ~y1200, 16:9 ~y984 — see cartoon_kit capY)."""
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        return
    patch = ("[0]split[a][b];[b]crop=1080:100:0:1030[p];[a][p]overlay=0:1150" if portrait else
             "[0]split[a][b];[b]crop=920:80:500:860[p];[a][p]overlay=500:945")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex", patch,
                           "-frames:v", "1", "-q:v", "2", str(dst)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", default=(dt.date.today() + dt.timedelta(days=1)).isoformat())
    ap.add_argument("--gio", default="19:30")
    ap.add_argument("--moi-ngay", type=int, default=1, help="số video mỗi ngày")
    a = ap.parse_args()
    (OUT / "anh_bia").mkdir(parents=True, exist_ok=True)

    items = lessons()
    by_grade = {}
    for g, d in items:
        by_grade.setdefault(g, []).append(d)
    titles = {d: json.loads((d / "lesson.json").read_text(encoding="utf-8"))["title"] for _, d in items}

    wb = Workbook()
    ws = wb.active
    ws.title = "Lịch đăng"
    head = ["STT", "Ngày đăng", "Giờ", "Lớp", "Bài", "Tên bài", "Tệp dọc 9:16", "Tệp ngang 16:9",
            "Ảnh bìa dọc", "Ảnh bìa ngang", "Tiêu đề YouTube Shorts", "Tiêu đề YouTube (video ngang)",
            "Mô tả YouTube", "Chú thích TikTok / Facebook Reels", "Hashtag",
            "Đã đăng YouTube", "Đã đăng TikTok", "Đã đăng Facebook"]
    ws.append(head)
    start = dt.date.fromisoformat(a.start)
    for i, (g, d) in enumerate(items):
        L = json.loads((d / "lesson.json").read_text(encoding="utf-8"))
        n, name = L["lesson"], clean(L["title"])
        f9, f16 = d / "cartoon" / "film_9x16.mp4", d / "cartoon" / "film_16x9.mp4"
        key = f"Lop_{g}_Bai_{n:02d}"
        t9, t16 = OUT / "anh_bia" / f"{key}_doc.jpg", OUT / "anh_bia" / f"{key}_ngang.jpg"
        thumb(f9, t9, True)
        thumb(f16, t16, False)

        recap = next((s for s in L["scenes"] if s["kind"] == "recap"), {})
        nhos = [clean(it.get("label", "")) for it in recap.get("items", [])]
        sib = by_grade[g]
        k = sib.index(d)
        prev = f"Bài {json.loads((sib[k-1]/'lesson.json').read_text(encoding='utf-8'))['lesson']}: {clean(titles[sib[k-1]])}" if k else ""
        nxt = f"Bài {json.loads((sib[k+1]/'lesson.json').read_text(encoding='utf-8'))['lesson']}: {clean(titles[sib[k+1]])}" if k + 1 < len(sib) else ""

        blob = (name + " " + " ".join(s.get("text", "") for s in L["scenes"])).lower()
        topic = list(dict.fromkeys(tag for kw, tag in TOPIC_TAGS if kw in blob))[:3]
        tags = [f"#tinhoc{g}", f"#tinhoclop{g}", "#ketnoitrithuc", "#hoctinhoc", *topic]
        tag_line = " ".join(tags)

        base = f"Tin học {g} · Bài {n}: {name}"
        yt_short = (base if len(base) <= 88 else base[:85] + "…") + " #Shorts"
        yt_long = base if len(base) <= 100 else base[:99] + "…"
        desc = re.sub(r"\n{3,}", "\n\n", "\n".join(x for x in [
            f"Bài giảng hoạt hình Tin học lớp {g}, Bài {n}: {name} (SGK Kết nối tri thức).",
            "",
            "Sau video này, em sẽ:",
            *[f"✅ {clean(o)}" for o in L.get("objectives", [])],
            "",
            "Ghi nhớ:" if nhos else None,
            *[f"• {x}" for x in nhos],
            "",
            f"⏮ Bài trước: {prev}" if prev else None,
            f"⏭ Bài tiếp theo: {nxt}" if nxt else None,
            "Theo dõi và đăng ký kênh để học bài tiếp theo nhé!",
            "",
            tag_line,
        ] if x is not None)).strip()
        cap = f"{base} 📚\n" + ("Ghi nhớ: " + "; ".join(nhos) + "\n" if nhos else "") + \
              "Theo dõi để học bài tiếp theo nhé!\n" + tag_line

        day = start + dt.timedelta(days=i // max(1, a.moi_ngay))
        ws.append([i + 1, day, a.gio, g, n, name, str(f9), str(f16), str(t9), str(t16),
                   yt_short, yt_long, desc, cap, tag_line, "", "", ""])

    widths = [5, 12, 7, 5, 5, 34, 18, 18, 18, 18, 40, 40, 60, 50, 36, 10, 10, 10]
    for col, w in enumerate(widths, 1):
        ws.column_dimensions[ws.cell(1, col).column_letter].width = w
    for row in ws.iter_rows(min_row=2):
        row[1].number_format = "dd/mm/yyyy"
        for c in row:
            c.alignment = Alignment(vertical="top", wrap_text=c.column in (6, 11, 12, 13, 14, 15))
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="2563EB")
        c.alignment = Alignment(vertical="center", wrap_text=True)
    ws.freeze_panes = "G2"
    tab = Table(displayName="LichDang", ref=f"A1:{ws.cell(1, len(head)).column_letter}{ws.max_row}")
    tab.tableStyleInfo = TableStyleInfo(name="TableStyleLight9", showRowStripes=True)
    ws.add_table(tab)
    wb.save(OUT / "lich_dang.xlsx")
    last = start + dt.timedelta(days=(len(items) - 1) // max(1, a.moi_ngay))
    print(f"{len(items)} video, {start:%d/%m/%Y} → {last:%d/%m/%Y}, {a.gio} -> {OUT / 'lich_dang.xlsx'}")


if __name__ == "__main__":
    main()
