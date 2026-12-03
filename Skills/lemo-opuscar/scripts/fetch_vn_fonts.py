"""Download Vietnamese-subset Google Fonts into <out_dir> as local .woff2 + fonts.css for offline Lemo-Opuscar rendering.

Usage:
  python fetch_vn_fonts.py "Be Vietnam Pro:wght@500;700;800|Barlow Condensed:wght@700;900" <project>/fonts
"""
import os
import re
import sys
import urllib.parse
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"


def main():
    if len(sys.argv) < 3:
        print('usage: python fetch_vn_fonts.py "Family1:wght@400;700|Family2:wght@700" <out_dir>')
        sys.exit(2)

    families = [f.strip() for f in sys.argv[1].split("|") if f.strip()]
    out_dir = sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)

    query = "&".join(f"family={urllib.parse.quote(f, safe=':@;,')}" for f in families)
    url = f"https://fonts.googleapis.com/css2?{query}&subset=vietnamese&display=block"
    css = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20).read().decode("utf-8")

    idx = 0

    def repl(m):
        nonlocal idx
        idx += 1
        fname = f"f{idx}.woff2"
        data = urllib.request.urlopen(urllib.request.Request(m.group(1), headers={"User-Agent": UA}), timeout=20).read()
        with open(os.path.join(out_dir, fname), "wb") as fp:
            fp.write(data)
        return f"url({fname})"

    local_css = re.sub(r"url\((https://[^)]+)\)", repl, css)
    with open(os.path.join(out_dir, "fonts.css"), "w", encoding="utf-8") as fp:
        fp.write(local_css)
    print(f"Saved {idx} font files + fonts.css -> {out_dir}")


if __name__ == "__main__":
    main()
