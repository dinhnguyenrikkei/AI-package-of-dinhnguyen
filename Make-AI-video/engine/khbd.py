"""Đọc nhanh mục tiêu + nội dung cốt lõi của một bài Tin học trong D:\\UNIGO.

Dùng: python khbd.py <lớp> <bài>      vd: python khbd.py 6 1
In: tên bài, các tiết, phần I. Mục tiêu (kiến thức/năng lực) và mục tiêu từng hoạt động.
"""
import re
import sys
import unicodedata
from pathlib import Path

import docx

ROOTS = [Path(r"D:\UNIGO\KHBD_Tin_học_Chuẩn_Mới"), Path(r"D:\UNIGO\KHBD_Tin_học")]


def nfc(s):
    return unicodedata.normalize("NFC", s)


def find(grade: int, lesson: int):
    pat = re.compile(rf"B(?:À|A)I_{lesson}(?![0-9])", re.IGNORECASE)
    for root in ROOTS:
        if not root.exists():
            continue
        d = root / nfc(f"Lớp_{grade}")
        if not d.exists():
            d = next((p for p in root.iterdir() if nfc(p.name) == nfc(f"Lớp_{grade}")), None)
        if not d:
            continue
        files = sorted(p for p in d.rglob("*.docx") if pat.search(nfc(p.name)))  # KHBD mới chia theo Tuần_XX
        if files:
            return files
    return []


def text_of(path):
    doc = docx.Document(str(path))
    lines = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    return lines


def main():
    g, b = int(sys.argv[1]), int(sys.argv[2])
    files = find(g, b)
    if not files:
        print("KHÔNG TÌM THẤY")
        return
    for f in files:
        lines = text_of(f)
        print("##", nfc(f.name))
        keep, out = False, []
        for ln in lines:
            if ln.startswith("I. Mục tiêu"):
                keep = True
            if ln.startswith("II.") or ln.startswith("RÚT KINH"):
                keep = False
            if keep and not ln.startswith(("NLS:", "AI:", "Tự học", "Giao tiếp", "Giải quyết", "Chăm chỉ", "Trung thực", "Trách nhiệm", "3. Phẩm", "2.3")):
                out.append(ln)
            if re.match(r"a\) Mục tiêu", ln):
                out.append("  HĐ " + ln.split(":", 1)[-1].strip())
        print("\n".join(out[:22]))


main()
