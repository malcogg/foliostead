#!/usr/bin/env python3
"""handoff.src.md (¦ = backtick) -> docs/CURSOR_HANDOFF.md + HANDOFF.html"""
import re, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
BT = chr(96)
src = (ROOT / "scripts/handoff.src.md").read_text().replace("¦", BT)
(ROOT / "docs").mkdir(exist_ok=True)
(ROOT / "docs/CURSOR_HANDOFF.md").write_text(src)

def inline(s):
    parts = re.split("(" + BT + "[^" + BT + "]+" + BT + ")", s)
    out = []
    for p in parts:
        if p.startswith(BT) and p.endswith(BT) and len(p) > 1:
            out.append("<code>" + html.escape(p[1:-1]) + "</code>"); continue
        t = html.escape(p, quote=False)
        t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
        t = re.sub(r"(https?://[^\s<)]+)", r'<a href="\1">\1</a>', t)
        out.append(t)
    return "".join(out)

lines = src.split("\n"); out = []; toc = []; i = 0
def slug(t): return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
while i < len(lines):
    l = lines[i]
    if l.startswith("#"):
        n = len(l) - len(l.lstrip("#")); t = l[n:].strip(); sid = slug(t)
        if n == 2: toc.append((t, sid))
        out.append(f'<h{n} id="{sid}">{inline(t)}</h{n}>'); i += 1; continue
    if l.strip() == "---": out.append("<hr>"); i += 1; continue
    if l.startswith(BT*3):  # FENCE
        i += 1; code = []
        while i < len(lines) and not lines[i].startswith(BT*3):
            code.append(lines[i]); i += 1
        i += 1
        out.append("<pre><code>" + html.escape("\n".join(code), quote=False) + "</code></pre>"); continue
    if l.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].startswith("|"):
            rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")]); i += 1
        h = rows[0]; body = [r for r in rows[2:]]
        out.append("<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in h) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table>")
        continue
    if re.match(r"^\s*(- |\d+\. )", l):
        ordered = bool(re.match(r"^\d+\. ", l)); items = []
        while i < len(lines) and re.match(r"^\s*(- |\d+\. )", lines[i]):
            items.append(re.sub(r"^\s*(- |\d+\. )", "", lines[i])); i += 1
        tag = "ol" if ordered else "ul"
        out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>"); continue
    if not l.strip(): i += 1; continue
    para = []
    while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||---|```|\s*- |\d+\. )", lines[i]):
        para.append(lines[i]); i += 1
    out.append("<p>" + inline(" ".join(para)) + "</p>")
tochtml = "".join(f'<a href="#{s}">{html.escape(t)}</a>' for t, s in toc)
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Foliostead · Cursor handoff</title><link rel="icon" href="assets/favicon.svg"><link rel="stylesheet" href="assets/app.css"><style>
body{{background:var(--paper)}}.hlay{{display:grid;grid-template-columns:260px 1fr;gap:40px;max-width:1240px;margin:0 auto;padding:36px 28px 80px}}
nav.toc{{position:sticky;top:20px;align-self:start;display:flex;flex-direction:column;gap:6px;font-size:13px}}nav.toc a{{text-decoration:none;color:#3a3d42}}nav.toc a:hover{{color:var(--accent)}}
article{{background:#fff;border:1px solid var(--line);border-radius:16px;padding:40px 48px;min-width:0}}article h1{{font-size:38px}}article h2{{margin-top:38px;font-size:26px}}article h3{{margin-top:24px}}
article p,article li{{font-size:15px;line-height:1.65}}article p{{margin:12px 0}}article code{{font:500 12.5px ui-monospace,Menlo,monospace;background:var(--paper2);padding:2px 5px;border-radius:5px;word-break:break-word}}
article table{{width:100%;border-collapse:collapse;margin:14px 0;font-size:13.5px}}article th{{text-align:left;background:var(--paper);font-size:12px;letter-spacing:.04em}}article th,article td{{border:1px solid var(--line);padding:8px 10px;vertical-align:top}}
article pre{{background:#101B3A;color:#F6F5F1;padding:16px 18px;border-radius:12px;overflow:auto;font:12.5px/1.55 ui-monospace,Menlo,monospace;white-space:pre-wrap}}article pre code{{background:none;padding:0;color:inherit}}article hr{{border:0;height:1px;background:var(--line);margin:30px 0}}article a{{color:#B53A0C}}
@media(max-width:900px){{.hlay{{grid-template-columns:1fr}}nav.toc{{position:static}}article{{padding:24px}}}}
</style></head><body><div class="hlay"><nav class="toc"><a class="logo" href="index.html" style="margin-bottom:14px"><i></i>Foliostead</a><b class="xs muted" style="letter-spacing:.12em;text-transform:uppercase">Handoff</b>{tochtml}<span class="hr"></span><a href="index.html">Screens →</a><a href="mindmap.html">Mind map →</a><a href="events.csv">events.csv</a><a href="docs/CURSOR_HANDOFF.md">CURSOR_HANDOFF.md</a></nav><article>{"".join(out)}</article></div></body></html>'''
(ROOT / "HANDOFF.html").write_text(page)
print("sections", len(toc))
