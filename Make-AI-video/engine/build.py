"""lesson.json + timing.json -> index.html (HyperFrames, 1080x1920). Các dạng cảnh dùng chung cho mọi bài."""
import html
import json
import re
from pathlib import Path

from icons import svg

ACC = "#4ade80"   # xanh Tin học
HI = "#ffb547"    # vàng nhấn
AIR = "#5cc8ff"   # xanh dương phụ
INK = "#f4f6fb"
COLORS = [AIR, HI, ACC, "#ff7a9a", "#a78bfa", "#ff9b3d"]


def esc(s):
    return html.escape(s or "")


def rich(s):
    """*chữ* -> <em>chữ</em>"""
    return re.sub(r"\*(.+?)\*", r"<em>\1</em>", esc(s))


def tok(w):
    import unicodedata
    return re.sub(r"[^\w]", "", unicodedata.normalize("NFC", (w or "").lower()))


class Anchor:
    def __init__(self, st):
        self.st = st

    def __call__(self, word=None, nth=1, frac=0.5):
        st = self.st
        if word:
            parts = [tok(p) for p in str(word).split()]
            ks = [w["k"] for w in st["words"]]
            hit = 0
            for i in range(len(ks) - len(parts) + 1):
                if ks[i:i + len(parts)] == parts:
                    hit += 1
                    if hit == nth:
                        return st["words"][i]["t"]
            print(f"  [!] không thấy từ '{word}' trong cảnh {st['id']} -> dùng mốc {frac:.0%}")
        return st["start"] + st["speech"] * frac


def spread(i, n, lo=0.12, hi=0.8):
    return lo + (hi - lo) * (i / max(1, n - 1)) if n > 1 else (lo + hi) / 2


def item_time(A, it, i, n):
    w = it.get("at")
    nth = 1
    if isinstance(w, list):
        w, nth = w
    return A(w, nth, spread(i, n)) - 0.12


# ---------- HTML từng dạng cảnh ----------
def card_html(cid, it, k, size=120, desc=True):
    col = it.get("color") or COLORS[k % len(COLORS)]
    d = f'<div class="desc">{rich(it["desc"])}</div>' if desc and it.get("desc") else ""
    return (f'<div class="card" id="{cid}">{svg(it.get("icon", "info"), col, size)}'
            f'<div class="lbl">{rich(it["label"])}</div>{d}</div>')


def scene_html(sc, idx, grade_tag):
    sid = sc["id"]
    kind = sc["kind"]
    kicker = f'<div class="kicker">{rich(sc.get("kicker", ""))}</div>' if sc.get("kicker") or kind == "hook" else ""
    if kind == "hook" and not sc.get("kicker"):
        kicker = f'<div class="kicker">{esc(grade_tag)}</div>'
    title = f'<h2 class="headline {"big" if kind == "hook" else ""}">{rich(sc.get("title", ""))}</h2>' if sc.get("title") else ""
    body = ""
    items = sc.get("items", [])
    if kind in ("hook", "cards"):
        n = len(items)
        body = f'<div class="grid g{n}">' + "".join(card_html(f"{sid}-i{k}", it, k, 150 if n <= 3 else 115) for k, it in enumerate(items)) + "</div>"
        if kind == "hook":
            body += f'<div class="qmark" id="{sid}-q">?</div>'
    elif kind == "compare":
        L, R = sc["left"], sc["right"]
        mid = "→" if sc.get("arrow") else "≠" if sc.get("differ") else "vs"
        body = (f'<div class="cmp">{card_html(sid + "-L", L, 0, 150)}'
                f'<div class="mid" id="{sid}-mid">{mid}</div>{card_html(sid + "-R", R, 1, 150)}</div>')
    elif kind == "flow":
        rows = []
        for k, it in enumerate(items):
            col = it.get("color") or COLORS[k % len(COLORS)]
            badge = svg(it["icon"], col, 84) if it.get("icon") else f'<div class="num" style="color:{col}">{k + 1}</div>'
            d = f'<div class="fdesc">{rich(it["desc"])}</div>' if it.get("desc") else ""
            arrow = '<div class="farrow">↓</div>' if k < len(items) - 1 else ""
            rows.append(f'<div class="frow" id="{sid}-i{k}"><div class="fbadge">{badge}</div>'
                        f'<div class="ftext"><div class="flbl">{rich(it["label"])}</div>{d}</div></div>{arrow}')
        body = f'<div class="flow f{len(items)}">' + "".join(rows) + "</div>"
    elif kind == "term":
        body = (f'<div class="term" id="{sid}-t">{svg(sc.get("icon", "bulb"), HI, 170)}'
                f'<div class="tword">{rich(sc["term"])}</div></div>'
                f'<div class="tdef" id="{sid}-d">{rich(sc["def"])}</div>')
    elif kind == "timeline":
        rows = []
        for k, it in enumerate(items):
            col = COLORS[k % len(COLORS)]
            rows.append(f'<div class="trow" id="{sid}-i{k}"><div class="tdot" style="background:{col}"></div>'
                        f'<div class="tyear" style="color:{col}">{esc(it.get("year", ""))}</div>'
                        f'{svg(it.get("icon", "star"), col, 76)}<div class="tlbl">{rich(it["label"])}</div></div>')
        body = f'<div class="tl"><div class="tline" id="{sid}-line"></div>' + "".join(rows) + "</div>"
    elif kind == "quiz":
        opts = []
        for k, o in enumerate(sc["options"]):
            opts.append(f'<div class="opt" id="{sid}-o{k}"><div class="ol">{"ABCD"[k]}</div><div class="ot">{rich(o)}</div>'
                        f'<div class="ok" id="{sid}-ok{k}">✓</div></div>')
        body = f'<div class="qbox">{svg("question", HI, 96)}<div class="qtext">{rich(sc["question"])}</div></div><div class="opts">{"".join(opts)}</div>'
    elif kind == "recap":
        rows = []
        for k, it in enumerate(items):
            rows.append(f'<div class="rrow" id="{sid}-i{k}"><div class="rbox"><span class="rtick" id="{sid}-k{k}">✓</span></div>'
                        f'<div class="rlbl">{rich(it["label"] if isinstance(it, dict) else it)}</div></div>')
        cta = sc.get("cta", "Theo dõi để học bài tiếp theo →")
        body = '<div class="recap">' + "".join(rows) + f'</div><div class="cta" id="{sid}-cta">{esc(cta)}</div>'
    note = f'<div class="note" id="{sid}-note">{rich(sc["note"])}</div>' if sc.get("note") else ""
    return (f'<section id="s-{sid}" class="scene clip" data-start="__S_{sid}__" data-duration="__D_{sid}__" data-track-index="1">'
            f'<div class="stage">{kicker}{title}{body}{note}</div></section>')


# ---------- hoạt hình ----------
def pop(sel, t, dy=40):
    return f'tl.fromTo("{sel}",{{opacity:0,y:{dy},scale:0.92}},{{opacity:1,y:0,scale:1,duration:0.4,ease:"back.out(2)"}},{t:.3f});'


def scene_js(sc, st, first):
    A = Anchor(st)
    sid, kind = sc["id"], sc["kind"]
    js = []
    items = sc.get("items", [])
    if kind in ("hook", "cards", "flow", "timeline", "recap"):
        if kind == "timeline":
            js.append(f'tl.fromTo("#{sid}-line",{{scaleY:0}},{{scaleY:1,duration:1.2,ease:"power1.inOut"}},{st["start"] + 0.2:.3f});')
        for k, it in enumerate(items):
            t = item_time(A, it if isinstance(it, dict) else {}, k, len(items))
            if first and kind == "hook":  # khung 0 làm ảnh bìa: thẻ hiện sẵn, chỉ nhún nhẹ
                js.append(f'tl.fromTo("#{sid}-i{k}",{{scale:1}},{{scale:1.07,duration:0.2,yoyo:true,repeat:1}},{max(0, t):.3f});')
            else:
                js.append(pop(f"#{sid}-i{k}", t))
            if kind == "recap":
                js.append(f'tl.fromTo("#{sid}-k{k}",{{opacity:0,scale:0.2}},{{opacity:1,scale:1,duration:0.3,ease:"back.out(3)"}},{t + 0.3:.3f});')
        if kind == "hook":
            q = A(sc.get("q_at"), 1, 0.7)
            js.append(f'tl.fromTo("#{sid}-q",{{opacity:0,scale:0.2,rotation:-20}},{{opacity:1,scale:1,rotation:0,duration:0.5,ease:"back.out(3)"}},{q:.3f});')
        if kind == "recap":
            js.append(pop(f"#{sid}-cta", A(sc.get("cta_at", "theo dõi"), 1, 0.85)))
    elif kind == "compare":
        tl_ = A(sc["left"].get("at"), 1, 0.15) - 0.1
        tr_ = A(sc["right"].get("at"), 1, 0.55) - 0.1
        js += [pop(f"#{sid}-L", tl_), pop(f"#{sid}-R", tr_),
               f'tl.fromTo("#{sid}-mid",{{opacity:0,scale:0.3}},{{opacity:1,scale:1,duration:0.35,ease:"back.out(3)"}},{tr_ - 0.2:.3f});']
    elif kind == "term":
        js += [pop(f"#{sid}-t", A(sc.get("term_at"), 1, 0.08)), pop(f"#{sid}-d", A(sc.get("def_at"), 1, 0.35))]
    elif kind == "quiz":
        for k in range(len(sc["options"])):
            js.append(pop(f"#{sid}-o{k}", A(None, 1, 0.25 + 0.12 * k), 20))
        ta = A(sc.get("answer_at"), 1, 0.78)
        for k in range(len(sc["options"])):
            if k == sc["answer"]:
                js.append(f'tl.to("#{sid}-o{k}",{{backgroundColor:"rgba(74,222,128,.22)",borderColor:"#4ade80",scale:1.04,duration:0.3}},{ta:.3f});')
                js.append(f'tl.fromTo("#{sid}-ok{k}",{{opacity:0,scale:0.2}},{{opacity:1,scale:1,duration:0.3,ease:"back.out(3)"}},{ta:.3f});')
            else:
                js.append(f'tl.to("#{sid}-o{k}",{{opacity:0.35,duration:0.3}},{ta:.3f});')
    if sc.get("note"):
        js.append(pop(f"#{sid}-note", A(sc.get("note_at"), 1, 0.7), 20))
    return js


def captions(timing):
    cap_html, cap_js, n = [], [], 0
    for st in timing["scenes"]:
        scene_end = st["start"] + st["duration"]
        groups = []
        words = st["words"]
        g = []
        for i, w in enumerate(words):
            g.append(w)
            nxt = words[i + 1] if i + 1 < len(words) else None
            pause = (nxt["t"] - (w["t"] + w["d"])) if nxt else 9
            if len(g) >= 5 or pause > 0.28 or nxt is None:
                if groups and len(g) <= 2 and len(groups[-1]) + len(g) <= 7:
                    groups[-1] += g
                else:
                    groups.append(g)
                g = []
        for gi, g in enumerate(groups):
            start = g[0]["t"] - 0.05
            stop = groups[gi + 1][0]["t"] - 0.05 if gi + 1 < len(groups) else scene_end - 0.05
            spans = []
            for w in g:
                wid = f"cw-{n}"
                n += 1
                spans.append(f'<span id="{wid}" class="w">{esc(w["w"])}</span>')
                cap_js.append(f'tl.to("#{wid}",{{color:"#ffb547",duration:0.08}},{w["t"]:.3f});'
                              f'tl.to("#{wid}",{{color:"#f4f6fb",duration:0.18}},{w["t"] + max(w["d"], 0.12):.3f});')
            cid = f"cap-{len(cap_html)}"
            cap_html.append(f'<div id="{cid}" class="cap clip" data-start="{start:.3f}" data-duration="{stop - start:.3f}" '
                            f'data-track-index="6"><span class="cap-line">{" ".join(spans)}</span></div>')
            cap_js.append(f'tl.fromTo("#{cid} .cap-line",{{opacity:0,y:24}},{{opacity:1,y:0,duration:0.16}},{start:.3f});')
    return cap_html, cap_js


def build(lesson_dir: Path, lesson: dict, timing: dict):
    tpl = (Path(__file__).parent / "base.html").read_text(encoding="utf-8")
    tag = f'Tin học {lesson["grade"]} · Bài {lesson["lesson"]}'
    T = {s["id"]: s for s in timing["scenes"]}
    scenes_html, js = [], []
    for i, sc in enumerate(lesson["scenes"]):
        st = T[sc["id"]]
        scenes_html.append(scene_html(sc, i, tag).replace(f"__S_{sc['id']}__", str(st["start"]))
                           .replace(f"__D_{sc['id']}__", str(st["duration"])))
        el = f"#s-{sc['id']} .stage"
        if i > 0:
            js.append(f'tl.fromTo("{el}",{{opacity:0,y:50}},{{opacity:1,y:0,duration:0.45,ease:"power3.out"}},{st["start"]:.3f});')
        if i < len(lesson["scenes"]) - 1:
            js.append(f'tl.to("{el}",{{opacity:0,y:-40,duration:0.3,ease:"power2.in"}},{st["start"] + st["duration"] - 0.3:.3f});')
        js += scene_js(sc, st, i == 0)
    cap_html, cap_js = captions(timing)
    out = (tpl.replace("__TOTAL__", str(timing["total"]))
              .replace("__TAG__", esc(f'Tin học {lesson["grade"]} · Bài {lesson["lesson"]}: {lesson["title"]}'))
              .replace("__SCENES__", "\n".join(scenes_html))
              .replace("__CAPTIONS__", "\n".join(cap_html))
              .replace("__JS__", "\n".join(js + cap_js)))
    (lesson_dir / "index.html").write_text(out, encoding="utf-8")
    return len(cap_html)
