"""Kiểm tra lesson.json theo mẫu 12/2026 trước khi tạo giọng.
Chạy: python check_lesson.py Lop_7/Bai_07_...  (nhiều bài được; không tham số = tất cả bài có cảnh 'title').
Báo: mốc at không có trong lời đọc, icon lạ, thiếu cảnh tên bài / đáp án quiz / bài tiếp theo, thời lượng ước tính."""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
PROPS = Path(r"D:\AI\Skills\antigravity-skills\skills\tin-hoc-cartoon\scripts\cartoon_props.js")
ICONS = set(re.findall(r"case '([a-z_]+)'", PROPS.read_text(encoding="utf-8")))
KINDS = {"title", "blocks", "hook", "cards", "flow", "compare", "term", "timeline", "quiz", "recap", "sheet", "code"}
WPS = 3.8  # từ/giây của giọng clone (đo trên bài thử Lớp 7 Bài 7: 119 s)


def norm(w):
    return re.sub(r"[.,!?:;*\"“”()]", "", w.lower())


def found(kw, words):
    if isinstance(kw, list):
        kw = kw[0]
    kw = str(kw).lower().strip()
    if not kw:
        return True
    if " " in kw:
        n = len(kw.split())
        return any(kw in " ".join(words[i:i + n]) for i in range(len(words)))
    return any(kw in w for w in words)


def check(d: Path):
    errs, L = [], json.loads((d / "lesson.json").read_text(encoding="utf-8"))
    sc0 = L["scenes"]
    if sc0[0]["kind"] != "title":
        errs.append("cảnh đầu phải là kind 'title'")
    nwords = 0
    ids = [s.get("id") for s in sc0]
    errs += [f"id cảnh bị trùng: {i}" for i in sorted({i for i in ids if ids.count(i) > 1})]
    for sc in sc0:
        sid, kind = sc.get("id"), sc.get("kind")
        if kind not in KINDS:
            errs.append(f"{sid}: kind lạ {kind}")
        words = [norm(w) for w in (sc.get("text", "") + " " + sc.get("answer_text", "")).split()]
        nwords += len(words)
        ats = [(k, sc[k]) for k in ("q_at", "def_at", "note_at", "answer_at", "cta_at", "term_at") if k in sc]
        for coll in ("items", "steps", "output"):
            for i, it in enumerate(sc.get(coll, [])):
                ats += [(f"{coll}[{i}].{k}", it[k]) for k in ("at", "paste_at") if k in it]
        if "chart" in sc and "at" in sc["chart"]:
            ats.append(("chart.at", sc["chart"]["at"]))
        for side in ("left", "right"):
            if side in sc and "at" in sc[side]:
                ats.append((f"{side}.at", sc[side]["at"]))
        for k, v in ats:
            if not found(v, words):
                errs.append(f"{sid}: {k}={v!r} không có trong lời đọc")
        icons = [sc.get("icon")] + [it.get("icon") for it in sc.get("items", [])] + \
                [sc.get(s, {}).get("icon") for s in ("left", "right")]
        for ic in filter(None, icons):
            if not ic.startswith("op:") and ic not in ICONS:
                errs.append(f"{sid}: icon lạ {ic}")
        for st in sc.get("steps", []):
            if st.get("do") == "copy" and not isinstance(st.get("to"), list):
                errs.append(f"{sid}: copy 'to' phải là danh sách ô, vd [\"E5\", \"E6\"]")
        if kind == "quiz":
            if not sc.get("answer_text", "").lower().startswith("đáp án"):
                errs.append(f"{sid}: quiz cần answer_text bắt đầu bằng 'Đáp án'")
            if not 0 <= sc.get("answer", -1) < len(sc.get("options", [])):
                errs.append(f"{sid}: answer ngoài phạm vi")
    last = sc0[-1]
    if last["kind"] != "recap" or "next" not in last and "đăng ký" not in last.get("text", "").lower():
        errs.append("recap cuối cần 'next' hoặc lời kêu gọi đăng ký")
    if "đăng ký" not in last.get("text", "").lower():
        errs.append("recap: lời đọc thiếu 'đăng ký kênh'")
    est = nwords / WPS + 0.35 * len(sc0) + 3.3 * sum(s["kind"] == "quiz" for s in sc0)
    return errs, len(sc0), est


if __name__ == "__main__":
    targets = [ROOT / a for a in sys.argv[1:]] or [p.parent for p in sorted(ROOT.glob("Lop_*/Bai_*/lesson.json"))
                                                  if '"kind": "title"' in p.read_text(encoding="utf-8")]
    bad = 0
    for d in targets:
        errs, n, est = check(d)
        bad += bool(errs)
        print(f"{'OK ' if not errs else 'ERR'} {d.parent.name}/{d.name}: {n} cảnh, ~{est:.0f}s")
        for e in errs:
            print("    -", e)
    sys.exit(1 if bad else 0)
