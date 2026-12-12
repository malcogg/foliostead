#!/usr/bin/env python3
"""Render an 8-page listing brochure the way the Desktop product does, then wrap it
in flipbook-7r plus the 360 layer (build-interactive.py).

Page structure and CSS are the agent brochure in
Desktop/My Ideas/Foliostead/v2/demo/index.html (816×1056, two magazine spreads).
The flipbook shell is content/flipbooks/7r-3d.html.
"""
import pathlib, re, subprocess, shutil
from PIL import Image
import segno

ROOT = pathlib.Path("/Users/lank/foliostead")
FONT = ROOT / "public/brochure-demo/assets/fonts"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PHOTOS = ROOT / "public/assets/listings"
AGENT = ROOT / "public/assets/agents/matthew.webp"
TMP = pathlib.Path("/tmp/fs-brochure")

CSS = r"""
@font-face{font-family:Fraunces;src:url("FONT/Fraunces.ttf");font-weight:100 900}
@font-face{font-family:"DM Sans";src:url("FONT/DMSans.ttf");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:816px;height:1056px;overflow:hidden;background:#fff}
.bp{width:816px;height:1056px;position:relative;overflow:hidden;background:var(--bpaper);color:var(--bink);font-family:var(--bt);font-size:13px;line-height:1.5}
.bp .abs{position:absolute}
.bp img{display:block;width:100%;height:100%;object-fit:cover}
.bp .ph{position:absolute;overflow:hidden;border-radius:6px;background:#d9d6ce}
.bp .ph figcaption,.bp .cap{position:absolute;left:0;right:0;bottom:0;padding:18px 12px 8px;font-size:10.5px;letter-spacing:.04em;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.55))}
.bp .eb{font:600 11px/1 var(--bt);letter-spacing:.17em;text-transform:uppercase;color:var(--baccent)}
.bp .d{font-family:var(--bd);font-weight:400;letter-spacing:-.01em}
.bp .hd{position:absolute;left:56px;right:56px;top:34px;display:flex;justify-content:space-between;font:600 10px/1 var(--bt);letter-spacing:.14em;text-transform:uppercase;color:var(--bmuted);padding-bottom:12px;border-bottom:1px solid var(--brule)}
.bp .ft{position:absolute;left:56px;right:56px;bottom:30px;display:flex;align-items:center;gap:10px;font:500 10px/1.3 var(--bt);color:var(--bmuted);padding-top:10px;border-top:1px solid var(--brule)}
.bp .ft b{color:var(--bink);font-weight:600}
.bp .ft .lg{width:16px;height:16px;border-radius:4px;flex:0 0 16px;object-fit:cover}
.bp .ft .pn{margin-left:auto;white-space:nowrap}
.bp .ft .mid{flex:1;text-align:center;padding:0 8px}
.bp .dark{background:var(--bpanel);color:#F5F3EE}
.bp .dark .hd,.bp .dark .ft{color:rgba(245,243,238,.62);border-color:rgba(245,243,238,.18)}
.bp .dark .ft b{color:#fff}
.bp .fact{border-top:1px solid var(--bink);padding-top:10px}
.bp .fact .v{font-family:var(--bd);font-size:28px;line-height:1.05}
.bp .fact .l{font:600 10px/1.3 var(--bt);letter-spacing:.12em;text-transform:uppercase;color:var(--bmuted);margin-top:6px}
.bp ul.ls{list-style:none;margin:0;padding:0}
.bp ul.ls li{display:flex;gap:9px;padding:7px 0;border-bottom:1px solid var(--brule);font-size:13px;line-height:1.35}
.bp ul.ls li:before{content:"";flex:0 0 5px;height:5px;margin-top:6px;border-radius:50%;background:var(--baccent)}
.bp .chipS{position:absolute;font:700 10px/1 var(--bt);letter-spacing:.14em;text-transform:uppercase;padding:7px 11px;border-radius:999px;border:1px solid currentColor;opacity:.85}
.bp .pill{display:inline-flex;align-items:center;height:36px;padding:0 20px;border-radius:999px;background:var(--baccent);color:var(--bpanel);font:600 13px/1 var(--bt)}
.bp .tbl{display:grid;grid-template-columns:150px 1fr;font-size:13px}
.bp .tbl div{padding:10px 0;border-bottom:1px solid var(--brule)}
.bp .tbl .k{color:var(--bmuted);font-weight:500}
.spread-clip{position:absolute;inset:0;overflow:hidden;background:#0a0c0e}
.spread-pane{position:absolute;top:0;left:0;height:100%;width:200%}
.spread-pg.is-right .spread-pane{left:-100%}
.spread-pane img{width:100%;height:100%;object-fit:cover;display:block}
""".replace("FONT", FONT.as_uri())

STYLE = "--bpaper:#FBFAF7;--bink:#101B3A;--bmuted:#5E6B66;--baccent:#B08D4C;--brule:#DCD8CC;--bpanel:#101B3A;--bd:Fraunces,Georgia,serif;--bt:'DM Sans',system-ui,sans-serif"


def photo(folder, name):
    return (PHOTOS / folder / name).as_uri()


def pages(L):
    P = lambda n: photo(L["folder"], n)
    agent = AGENT.as_uri()
    qr = L["qr"]
    foot = L["foot"]

    def hd(sec):
        return f'<div class="hd"><span>Active Life Properties</span><span>{sec}</span><span>Matthew Pfohl</span></div>'

    total = L["pages"]

    def ft(n):
        return (
            f'<div class="ft"><b>Active Life</b><span class="mid">{foot}</span>'
            f'<span class="pn">{n:02d} / {total:02d}</span></div>'
        )

    def ph(src, style, cap, pos="50% 50%"):
        return (
            f'<figure class="ph" style="{style};margin:0"><img src="{src}" alt="{cap}" style="object-position:{pos}">'
            f"<figcaption>{cap}</figcaption></figure>"
        )

    def spread(src, side, num, cap):
        extra = ""
        if side == "right":
            extra = (
                f'<div class="abs" style="left:40px;right:40px;bottom:36px;z-index:2;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.55)">'
                f'<div class="eb" style="color:#fff;opacity:.85">{cap["kicker"]}</div>'
                f'<div class="d" style="font-size:34px;line-height:1.1;margin-top:8px">{cap["title"]}</div>'
                f'<div style="margin-top:10px;font:500 11px/1.4 var(--bt);opacity:.85">Photos supplied for this sample · {num:02d} / {total:02d}</div></div>'
            )
        else:
            extra = f'<div class="abs" style="left:28px;bottom:28px;z-index:2;color:#fff;font:500 10px/1.4 var(--bt);letter-spacing:.08em;text-shadow:0 1px 8px rgba(0,0,0,.6)">{num:02d} / {total:02d}</div>'
        return (
            f'<div class="abs spread-pg is-{side}" style="inset:0"><div class="spread-clip"><div class="spread-pane">'
            f'<img src="{src}" alt="{cap.get("alt","")}" style="object-position:{cap.get("pos","50% 50%")}"></div></div>{extra}</div>'
        )

    c = L["cover"]
    cover = f'''<div class="abs dark" style="inset:0">
 <div class="abs" style="left:56px;top:48px;display:flex;align-items:center;gap:12px;background:var(--bpaper);color:var(--bink);border-radius:999px;padding:7px 18px 7px 8px"><img src="{agent}" alt="" style="width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:center 18%"><span style="font:600 10.5px/1.25 var(--bt);letter-spacing:.12em;text-transform:uppercase">Active Life Properties<br><span style="font-weight:500;letter-spacing:.06em;color:var(--bmuted);text-transform:none">Matthew Pfohl</span></span></div>
 <span class="chipS" style="right:56px;top:58px;color:#F5F3EE">Sample mockup</span>
 <div class="abs eb" style="left:56px;top:160px">{c["eyebrow"]}</div>
 <div class="abs d" style="left:56px;top:190px;font-size:84px;line-height:.98;width:700px">{c["title"]}</div>
 <div class="abs" style="left:56px;top:300px;font:500 17px/1.4 var(--bt);color:rgba(245,243,238,.8)">{c["address"]}</div>
 <div class="abs" style="left:56px;right:56px;top:360px;border-top:1px solid rgba(245,243,238,.28);padding-top:20px;display:flex;justify-content:space-between;align-items:flex-start;gap:30px">
  <div style="width:440px;font-size:16px;line-height:1.55;color:rgba(245,243,238,.86)">{c["blurb"]}</div>
  <div class="d" style="font-size:46px;line-height:1;color:var(--baccent);white-space:nowrap">{c["price"]}</div></div>
 <div class="abs" style="left:56px;right:56px;top:478px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px;font-size:12px">{c["stats"]}</div>
 <div class="abs" style="left:0;right:0;top:570px;bottom:0"><img src="{P(c["hero"])}" alt="" style="object-position:{c["hero_pos"]}"></div>
</div>'''

    s1, s2 = L["spread1"], L["spread2"]
    r, d, b = L["residence"], L["design"], L["back"]
    out = [
        cover,
        spread(P(s1["file"]), "left", 2, s1),
        spread(P(s1["file"]), "right", 3, s1),
        f'''{hd("The residence")}
 <div class="abs" style="left:56px;top:88px;width:300px"><div class="eb">The residence</div>
  <div class="d" style="font-size:42px;line-height:1.02;margin-top:14px">{r["title"]}</div>
  <p style="margin:18px 0 0;font-size:13.5px;line-height:1.6;color:var(--bmuted)">{r["p1"]}</p>
  <p style="margin:12px 0 0;font-size:13.5px;line-height:1.6;color:var(--bmuted)">{r["p2"]}</p></div>
 {ph(P(r["side"]), "left:378px;top:88px;width:382px;height:430px", r["side_cap"], r.get("side_pos","50% 50%"))}
 {ph(P(r["wide"]), "left:56px;top:548px;width:704px;height:270px", r["wide_cap"], r.get("wide_pos","50% 50%"))}
 <div class="abs" style="left:56px;right:56px;top:846px;display:grid;grid-template-columns:repeat(5,1fr);gap:16px">{r["facts"]}</div>
 {ft(4)}''',
        f'''{hd("The home")}
 <div class="abs" style="left:56px;top:88px;width:704px"><div class="eb">The home</div>
  <div class="d" style="font-size:40px;line-height:1.02;margin-top:12px;max-width:640px">{d["title"]}</div></div>
 <div class="abs" style="left:56px;right:56px;top:230px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px">{d["cols"]}</div>
 {ph(P(d["a"]), "left:56px;top:520px;width:224px;height:250px", d["ac"], "50% 40%")}
 {ph(P(d["b"]), "left:296px;top:520px;width:224px;height:250px", d["bc"], "50% 40%")}
 {ph(P(d["c"]), "left:536px;top:520px;width:224px;height:250px", d["cc"], "50% 40%")}
 <div class="abs" style="left:56px;right:56px;top:800px;font-family:var(--bd);font-size:20px;line-height:1.35">{d["line"]}</div>
 {ft(5)}''',
        spread(P(s2["file"]), "left", 6, s2),
        spread(P(s2["file"]), "right", 7, s2),
    ]

    def hero(file, num, kicker, title, pos="50% 42%"):
        return (
            f'<div class="abs" style="inset:0"><img src="{P(file)}" alt="{title}" style="object-position:{pos}">'
            f'<div class="abs" style="left:48px;right:48px;bottom:48px;z-index:2;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.55)">'
            f'<div class="eb" style="color:#fff;opacity:.9">{kicker}</div>'
            f'<div class="d" style="font-size:42px;line-height:1.05;margin-top:10px;max-width:640px">{title}</div>'
            f'<div style="margin-top:12px;font:500 11px/1.4 var(--bt);letter-spacing:.08em">{num:02d} / {total:02d}</div></div></div>'
        )

    def essay(sec, kicker, title, body, file, cap, num, pos="50% 45%"):
        return f'''{hd(sec)}
 <div class="abs" style="left:56px;top:88px;width:704px"><div class="eb">{kicker}</div>
  <div class="d" style="font-size:42px;line-height:1.02;margin-top:12px;max-width:640px">{title}</div>
  <p style="margin:14px 0 0;max-width:640px;font-size:14px;line-height:1.55;color:var(--bmuted)">{body}</p></div>
 {ph(P(file), "left:56px;top:300px;width:704px;height:620px", cap, pos)}
 {ft(num)}'''

    def duo(sec, kicker, title, a, ac, b, bc, num):
        return f'''{hd(sec)}
 <div class="abs" style="left:56px;top:84px;width:704px"><div class="eb">{kicker}</div>
  <div class="d" style="font-size:40px;line-height:1.02;margin-top:10px">{title}</div></div>
 {ph(P(a), "left:56px;top:210px;width:344px;height:700px", ac, "50% 40%")}
 {ph(P(b), "left:416px;top:210px;width:344px;height:700px", bc, "50% 40%")}
 {ft(num)}'''

    def trio(sec, kicker, title, shots, num):
        figs = ""
        for i, (file, cap) in enumerate(shots):
            left = 56 + i * 236
            figs += ph(P(file), f"left:{left}px;top:250px;width:220px;height:640px", cap, "50% 40%")
        return f'''{hd(sec)}
 <div class="abs" style="left:56px;top:84px;width:704px"><div class="eb">{kicker}</div>
  <div class="d" style="font-size:40px;line-height:1.02;margin-top:10px">{title}</div></div>
 {figs}
 {ft(num)}'''

    if L["folder"] == "a1a-122":
        out += [
            essay("The kitchen", "Toward the balcony", "The kitchen opens to the palms.", "Impact glass throughout. The balcony faces the Atlantic.", "kitchen-view.webp", "Kitchen opening to the balcony", 8, "50% 45%"),
            duo("Both sides", "Atlantic and lake", "A balcony each way.", "lake.webp", "Toward the lake", "living-2.webp", "The living room", 9),
            spread(P("coast.jpg"), "left", 10, {"file": "coast.jpg", "kicker": "Jupiter", "title": "The coast at Jupiter by the Sea.", "alt": "Jupiter coast", "pos": "center 55%"}),
            spread(P("coast.jpg"), "right", 11, {"file": "coast.jpg", "kicker": "Jupiter", "title": "The coast at Jupiter by the Sea.", "alt": "Jupiter coast", "pos": "center 55%"}),
            duo("The bedrooms", "Two bedrooms and a den", "Set up for how it is lived in.", "bedroom.webp", "Bedroom", "bath.webp", "Primary bath", 12),
            hero("beach.webp", 13, "Across A1A", "The beach is in front of the building.", "50% 55%"),
        ]
    else:
        out += [
            essay("The living room", "Nautilus 220", "Another look toward the water.", "South Building residence 1008. The water is on the balcony.", "living-2.webp", "Living room opening to the balcony", 8, "50% 42%"),
            trio("The bedrooms", "Three bedrooms, plus a den", "Primary, and two more.", [("primary.webp", "Primary bedroom"), ("bedroom.webp", "Bedroom"), ("twins.webp", "Bedroom")], 9),
            spread(P("marina.webp"), "left", 10, {"file": "marina.webp", "kicker": "Lake Park", "title": "Beside Lake Park Harbor Marina.", "alt": "Marina", "pos": "50% 45%"}),
            spread(P("marina.webp"), "right", 11, {"file": "marina.webp", "kicker": "Lake Park", "title": "Beside Lake Park Harbor Marina.", "alt": "Marina", "pos": "50% 45%"}),
            trio("The baths", "Three full, one half", "Primary bath, and the den.", [("den.webp", "Den"), ("bath.webp", "Primary bath"), ("tub.webp", "Bath")], 12),
            hero("pools.webp", 13, "The community", "Pools between the towers.", "50% 45%"),
            essay("The residence", "Negotiable", "Furniture is not in the price.", "Furniture is negotiable. Dockage, the boat club, and charters are arranged separately.", "chair.webp", "The residence", 14, "50% 50%"),
        ]
    out.append(
        f'''<div class="abs dark" style="inset:0">
 {hd("Next step")}
 <div class="abs eb" style="left:56px;top:100px">Next step</div>
 <div class="abs d" style="left:56px;top:128px;font-size:52px;line-height:1.02;width:440px">See it in person.</div>
 <p class="abs" style="left:56px;top:250px;width:420px;margin:0;font-size:14px;line-height:1.55;color:rgba(245,243,238,.8)">{b["blurb"]}</p>
 <div class="abs" style="left:56px;top:330px"><span class="pill">Request a showing</span></div>
 <div class="abs" style="right:56px;top:100px;width:190px;background:#fff;border-radius:14px;padding:12px"><img src="{qr}" alt="QR code" style="width:166px;height:166px;object-fit:contain"><div style="text-align:center;color:#555;font:600 9.5px/1.3 var(--bt);letter-spacing:.12em;text-transform:uppercase;margin-top:4px">Scan for the listing</div></div>
 <div class="abs" style="left:56px;right:56px;top:400px;display:grid;grid-template-columns:1.1fr 1fr;gap:28px;padding-top:18px;border-top:1px solid rgba(245,243,238,.22)">
  <div><div style="font:600 10px/1 var(--bt);letter-spacing:.16em;text-transform:uppercase;opacity:.6;margin-bottom:10px">{b["amen_h"]}</div><ul class="ls" style="border:0">{b["amens"]}</ul></div>
  <div class="tbl" style="color:#F5F3EE">{b["rows"]}</div>
 </div>
 <div class="abs" style="left:56px;right:56px;top:640px;display:grid;grid-template-columns:72px 1fr 1fr;gap:20px;padding-top:18px;border-top:1px solid rgba(245,243,238,.22)">
  <img src="{agent}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover;object-position:center 18%">
  <div><div style="font:600 10px/1 var(--bt);letter-spacing:.16em;text-transform:uppercase;opacity:.6">Presented by</div><div class="d" style="font-size:26px;line-height:1.15;margin-top:8px">Matthew Pfohl</div><div style="font-size:12.5px;opacity:.8;margin-top:2px">Active Life Properties</div></div>
  <div style="font-size:13px;line-height:1.7"><div style="font:600 10px/1 var(--bt);letter-spacing:.16em;text-transform:uppercase;opacity:.6;margin-bottom:6px">Contact</div>561.529.0054<br>mpfohl@activelifeproperties.com</div></div>
 {ph(P(b["strip"]), "left:56px;right:56px;top:770px;width:704px;height:120px", b["strip_cap"], "50% 45%")}
 <p class="abs" style="left:56px;right:56px;top:902px;margin:0;font-size:9.5px;line-height:1.45;color:rgba(245,243,238,.62)">{b["legal"]}</p>
 {ft(total)}
</div>'''
    )
    if len(out) != total:
        raise SystemExit(f"{L['folder']}: built {len(out)} pages, expected {total}")
    return out


def stat(v, label):
    return f'<div><b style="font-size:22px;font-weight:600">{v}</b><br><span style="opacity:.7;letter-spacing:.1em;text-transform:uppercase;font-size:10px">{label}</span></div>'


def fact(v, label):
    return f'<div class="fact"><div class="v">{v}</div><div class="l">{label}</div></div>'


def col(title, items):
    lis = "".join(f"<li>{x}</li>" for x in items)
    return f'<div><div class="eb" style="color:var(--bink);padding-bottom:8px;border-bottom:1px solid var(--bink)">{title}</div><ul class="ls">{lis}</ul></div>'


def amen(items):
    return "".join(
        f'<li style="border-color:rgba(245,243,238,.15)">{x}</li>' for x in items
    )


def rows(pairs):
    return "".join(
        f'<div class="k" style="color:rgba(245,243,238,.62)">{k}</div><div>{v}</div>' for k, v in pairs
    )


def shoot(html, dest):
    TMP.mkdir(exist_ok=True)
    src = TMP / "page.html"
    src.write_text(
        f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head>'
        f'<body><div class="bp" style="{STYLE}">{html}</div></body></html>'
    )
    png = TMP / "shot.png"
    if png.exists():
        png.unlink()
    subprocess.run(
        [
            CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
            "--force-device-scale-factor=1", "--window-size=816,1056",
            "--virtual-time-budget=2500", f"--screenshot={png}", src.as_uri(),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    im = Image.open(png).convert("RGB")
    im = im.crop((0, 0, 816, 1056))
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, quality=88, optimize=True)


def qr(url, dest):
    segno.make(url, error="m").save(dest, scale=12, border=1, dark="#111111")
    return dest.as_uri()


def build_flip(kind_file, title, price, place, pdf_name, folder, tours_js, n_pages, agent=None):
    src = (ROOT / "content/flipbooks/7r-3d.html").read_text()
    src = src.replace(
        "425 S Beach Rd #7R · Active Life Properties",
        title,
    )
    # The viewer chip is cloned from the 7R book. Swap the person when this listing is someone else's.
    if agent:
        src = src.replace(
            'src="/assets/agents/danny.jpg" alt="Danny O\'Connell"',
            f'src="{agent["photo"]}" alt="{agent["name"]}"',
        )
        src = src.replace(">Danny O'Connell<", f">{agent['name']}<")
        src = src.replace('aria-label="Danny O\'Connell"', f'aria-label="{agent["name"]}"')
    src = src.replace(
        '<span class="who-addr">425 S Beach Rd #7R</span>',
        f'<span class="who-addr">{title.split(" · ")[0]}</span>',
    )
    src = src.replace(
        '<span class="who-sub">Active Life Properties · Tequesta, Florida · $4,400,000</span>',
        f'<span class="who-sub">Active Life Properties · {place} · {price}</span>',
    )
    src = src.replace(
        "brochure-demo/out/425-s-beach-rd-7r--harbor-pine--SAMPLE.pdf",
        f"brochure-demo/out/{pdf_name}",
    )
    pages = ", ".join(f'"brochure-demo/out/web/{folder}/p{i}.jpg"' for i in range(1, n_pages + 1))
    src = re.sub(r'const P=\[.*?\];', f"const P=[{pages}];", src, count=1)
    reader = "".join(
        f'<img src="brochure-demo/out/web/{folder}/p{i}.jpg" alt="Page {i}" loading="lazy">'
        for i in range(1, n_pages + 1)
    )
    src = re.sub(r'<div class="reader">.*?</div>', f'<div class="reader">{reader}</div>', src, count=1)
    src = re.sub(r"const TOURS = \{.*?\n\};", "const TOURS = " + tours_js, src, count=1, flags=re.S)
    src = src.replace(
        "const desk = { 1: new Pano(book, 1, false), 3: new Pano(book, 3, false) };",
        "const desk = { 1: new Pano(book, 1, false), 3: new Pano(book, 3, false), 5: new Pano(book, 5, false) };",
    )
    src = src.replace("[[1, 2], [3, 6]].forEach", "[[1, 2], [3, 6], [5, 10]].forEach")
    (ROOT / "content/flipbooks" / kind_file).write_text(src)


def main():
    TMP.mkdir(exist_ok=True)
    a1a_qr = qr(
        "https://activelifeproperties.com/listing-detail/1176508043/1660-S-Highway-A1A-122-Jupiter-FL",
        TMP / "a1a-qr.png",
    )
    lake_qr = qr(
        "https://activelifeproperties.com/listing-detail/1192400554/220-Lake-Shore-DR-1008-Lake-Park-FL",
        TMP / "lake-qr.png",
    )
    legal_a = "A Foliostead sample, not an official Active Life Properties document. Listed by Matthew Pfohl, Active Life Properties, LLC. MLS R11132447. Photos supplied for this sample. Verify with the listing agent."
    legal_l = "A Foliostead sample, not an official Active Life Properties document. Listed by Matthew Pfohl, Active Life Properties, LLC. MLS B26102093. Photos supplied for this sample. Verify with the listing agent."
    listings = {
        "a1a-122": {
            "folder": "a1a-122",
            "qr": a1a_qr,
            "foot": "Sample · 1660 S Highway A1A #122 · MLS R11132447",
            "cover": {
                "eyebrow": "Jupiter, Florida · Jupiter by the Sea",
                "title": "A1A #122",
                "address": "1660 S Highway A1A · Jupiter, FL 33477",
                "blurb": "Two residences per floor. A balcony toward the Atlantic and a balcony toward the lake. Impact glass throughout. Beach access is across A1A.",
                "price": "$1,435,000",
                "hero": "living.webp",
                "hero_pos": "50% 45%",
                "stats": stat("3", "Bedrooms") + stat("2", "Baths") + stat("2,200", "Square feet") + stat("1996", "Year built"),
            },
            "spread1": {"file": "living.webp", "kicker": "Jupiter by the Sea", "title": "The living room, toward the palms.", "alt": "Living room", "pos": "50% 45%"},
            "spread2": {"file": "pool.webp", "kicker": "Across A1A", "title": "The pool, and the Atlantic.", "alt": "Pool and ocean", "pos": "50% 40%"},
            "residence": {
                "title": "Ocean one way. The lake the other.",
                "p1": "About 2,200 square feet, with impact glass throughout. Designed as three bedrooms, and set up now as two bedrooms and a den.",
                "p2": "The community has a pool, a fitness center, tennis, and pickleball. Furnishings are negotiable.",
                "side": "balcony.webp", "side_cap": "Balcony toward the palms", "side_pos": "50% 40%",
                "wide": "palms.webp", "wide_cap": "The Atlantic from the residence", "wide_pos": "50% 40%",
                "facts": fact("3", "Bedrooms") + fact("2", "Baths") + fact("2,200", "Square feet") + fact("1996", "Built") + fact("$652", "Per sq ft"),
            },
            "design": {
                "title": "Set up as two bedrooms and a den.",
                "cols": col("The residence", ["Impact glass throughout", "Two bedrooms and a den", "Furnishings are negotiable"])
                + col("The community", ["Pool and fitness center", "Tennis and pickleball", "Two residences per floor"])
                + col("Parking", ["Interior space 15", "One unassigned exterior space", "Beach access across A1A"]),
                "a": "kitchen.webp", "ac": "Kitchen",
                "b": "primary.webp", "bc": "Primary bedroom",
                "c": "den.webp", "cc": "Den",
                "line": "Listed by Matthew Pfohl, Active Life Properties.",
            },
            "back": {
                "blurb": "Open the 3D brochure to look around, or ask Matthew Pfohl for a showing of 1660 S Highway A1A #122.",
                "amen_h": "At the residence",
                "amens": amen(["Pool, fitness, tennis, and pickleball", "Beach access across A1A", "Impact glass throughout"]),
                "rows": rows([("Price", "$1,435,000"), ("HOA", "$6,164 per quarter"), ("Per sq ft", "$652"), ("MLS", "R11132447")]),
                "strip": "beach.webp", "strip_cap": "The beach across A1A",
                "legal": legal_a,
            },
            "pages": 14,
        },
        "lake-shore-1008": {
            "folder": "lake-shore-1008",
            "qr": lake_qr,
            "foot": "Sample · 220 Lake Shore DR #1008 · MLS B26102093",
            "cover": {
                "eyebrow": "Lake Park, Florida · Nautilus 220",
                "title": "#1008",
                "address": "220 Lake Shore DR · Lake Park, FL 33403",
                "blurb": "South Building residence 1008, beside Lake Park Harbor Marina, with the water on the balcony.",
                "price": "$1,895,000",
                "hero": "living.webp",
                "hero_pos": "50% 40%",
                "stats": stat("3 + den", "Bedrooms") + stat("3 + ½", "Baths") + stat("2,232", "Square feet") + stat("2025", "Year built"),
            },
            "spread1": {"file": "living.webp", "kicker": "Nautilus 220", "title": "The water, from the living room.", "alt": "Living room", "pos": "50% 42%"},
            "spread2": {"file": "water.webp", "kicker": "Lake Park Harbor Marina", "title": "The water over the pool.", "alt": "Water view", "pos": "50% 45%"},
            "residence": {
                "title": "The water is on the balcony.",
                "p1": "3 bedrooms plus a den. 3 full baths and 1 half bath. 2,232 square feet, built in 2025.",
                "p2": "Miele appliances, motorized shades, and the custom primary closet stay with the residence. Furniture is negotiable and is not in the price.",
                "side": "balcony.webp", "side_cap": "Balcony over the marina", "side_pos": "50% 40%",
                "wide": "marina.webp", "wide_cap": "Beside Lake Park Harbor Marina", "wide_pos": "50% 45%",
                "facts": fact("3 + den", "Bedrooms") + fact("3 + ½", "Baths") + fact("2,232", "Square feet") + fact("2025", "Built") + fact("$849", "Per sq ft"),
            },
            "design": {
                "title": "What stays, and what is arranged separately.",
                "cols": col("Stays", ["Miele appliances", "Motorized shades", "Custom primary closet"])
                + col("The building", ["Beside the marina", "Rooftop pool", "Community pools"])
                + col("Separate", ["Furniture is negotiable", "Dockage", "Boat club and charters"]),
                "a": "kitchen.webp", "ac": "Kitchen",
                "b": "primary-sunset.webp", "bc": "Primary bedroom",
                "c": "rooftop.webp", "cc": "Rooftop pool",
                "line": "Listed by Matthew Pfohl, Active Life Properties.",
            },
            "back": {
                "blurb": "Open the 3D brochure to look around, or ask Matthew Pfohl for a showing of 220 Lake Shore DR #1008.",
                "amen_h": "At the residence",
                "amens": amen(["Beside Lake Park Harbor Marina", "Water on the balcony", "Rooftop pool and community pools"]),
                "rows": rows([("Price", "$1,895,000"), ("HOA", "$7,686 per quarter"), ("Per sq ft", "$849"), ("MLS", "B26102093")]),
                "strip": "rooftop.webp", "strip_cap": "Rooftop pool",
                "legal": legal_l,
            },
            "pages": 15,
        },
    }
    for slug, L in listings.items():
        htmls = pages(L)
        outdir = ROOT / "public/brochure-demo/out/web" / slug
        jpgs = []
        for i, html in enumerate(htmls, 1):
            dest = outdir / f"p{i}.jpg"
            print("page", slug, i, flush=True)
            shoot(html, dest)
            jpgs.append(Image.open(dest).convert("RGB"))
        pdf = ROOT / "public/brochure-demo/out" / f"{slug}.pdf"
        jpgs[0].save(pdf, save_all=True, append_images=jpgs[1:], quality=90)
        print("pdf", pdf.name, pdf.stat().st_size)

    def tours(a_src, a_pills, b_src, b_pills, c_src, c_pills, aspect, aspect_c):
        def pill(p):
            return "{k:%r, u:%s, v:%s, label:%r, title:%r, text:%r, dist:%r}" % (
                p["k"], p["u"], p["v"], p["label"], p["title"], p["text"], p["dist"]
            )
        def block(src, pills, ratio):
            return "{ src: %r, hfov: 96, aspect: %s, hot: { x: .5, y: .42 }, mobHot: { x: .5, y: .34 }, mobCenter: .62, pills: [%s] }" % (
                src, ratio, ", ".join(pill(p) for p in pills)
            )
        return "{ 1: %s, 3: %s, 5: %s };" % (
            block(a_src, a_pills, aspect), block(b_src, b_pills, aspect), block(c_src, c_pills, aspect_c)
        )

    a_pills = [
        {"k": "beach", "u": ".74", "v": ".38", "label": "Beach across A1A", "title": "Beach across A1A", "text": "Beach access is across A1A.", "dist": "Across A1A"},
        {"k": "wind", "u": ".55", "v": ".52", "label": "Atlantic balcony", "title": "Atlantic balcony", "text": "A balcony toward the Atlantic.", "dist": "Private balcony"},
        {"k": "water", "u": ".28", "v": ".42", "label": "Lake balcony", "title": "Lake balcony", "text": "A second balcony toward the lake.", "dist": "Private balcony"},
        {"k": "park", "u": ".42", "v": ".66", "label": "Pool and courts", "title": "Pool and courts", "text": "Pool, fitness center, tennis, and pickleball.", "dist": "In the community"},
    ]
    a_pills2 = [
        {"k": "beach", "u": ".72", "v": ".36", "label": "The Atlantic", "title": "The Atlantic", "text": "The beach is in front of Jupiter by the Sea, across A1A.", "dist": "Across A1A"},
        {"k": "park", "u": ".40", "v": ".58", "label": "Community pool", "title": "Community pool", "text": "The pool sits with the ocean beyond A1A.", "dist": "In the community"},
    ]
    a_pills3 = [
        {"k": "beach", "u": ".55", "v": ".48", "label": "Jupiter by the Sea", "title": "Jupiter by the Sea", "text": "The residence is in Jupiter by the Sea, with the beach across A1A.", "dist": "Across A1A"},
        {"k": "water", "u": ".30", "v": ".62", "label": "Two balconies", "title": "Two balconies", "text": "One balcony toward the Atlantic, one toward the lake.", "dist": "Private balcony"},
    ]
    l_pills = [
        {"k": "water", "u": ".70", "v": ".40", "label": "Water on the balcony", "title": "Water on the balcony", "text": "The residence looks out over the water.", "dist": "From the residence"},
        {"k": "wind", "u": ".48", "v": ".55", "label": "The balcony", "title": "The balcony", "text": "South Building residence 1008, with the water on the balcony.", "dist": "Private balcony"},
        {"k": "bag", "u": ".30", "v": ".62", "label": "Furniture negotiable", "title": "Furniture negotiable", "text": "Furniture is negotiable and is not included in the price.", "dist": "Not in the price"},
    ]
    l_pills2 = [
        {"k": "water", "u": ".62", "v": ".38", "label": "The marina", "title": "Lake Park Harbor Marina", "text": "The building sits beside Lake Park Harbor Marina.", "dist": "Beside the building"},
        {"k": "park", "u": ".40", "v": ".62", "label": "The pool", "title": "The pool", "text": "The water view is over the pool. There is also a rooftop pool.", "dist": "In the community"},
        {"k": "rock", "u": ".22", "v": ".48", "label": "Dockage separate", "title": "Dockage separate", "text": "Dockage, the boat club, and charters are arranged separately.", "dist": "Arranged separately"},
    ]
    l_pills3 = [
        {"k": "water", "u": ".48", "v": ".55", "label": "The marina", "title": "Lake Park Harbor Marina", "text": "Nautilus 220 sits beside Lake Park Harbor Marina.", "dist": "Beside the building"},
        {"k": "rock", "u": ".72", "v": ".40", "label": "Dockage separate", "title": "Dockage separate", "text": "Dockage, the boat club, and charters are arranged separately.", "dist": "Arranged separately"},
    ]
    aspect = "1024/682"
    build_flip(
        "a1a-3d.html",
        "1660 S Highway A1A #122 · Active Life Properties",
        "$1,435,000",
        "Jupiter, Florida",
        "a1a-122.pdf",
        "a1a-122",
        tours("assets/listings/a1a-122/living.webp", a_pills, "assets/listings/a1a-122/pool.webp", a_pills2, "assets/listings/a1a-122/coast.jpg", a_pills3, aspect, aspect),
        14,
        agent={"photo": "/assets/agents/matthew.webp", "name": "Matthew Pfohl"},
    )
    build_flip(
        "lake-3d.html",
        "220 Lake Shore DR #1008 · Active Life Properties",
        "$1,895,000",
        "Lake Park, Florida",
        "lake-shore-1008.pdf",
        "lake-shore-1008",
        tours("assets/listings/lake-shore-1008/living.webp", l_pills, "assets/listings/lake-shore-1008/water.webp", l_pills2, "assets/listings/lake-shore-1008/marina.webp", l_pills3, "1024/682", "1024/576"),
        15,
        agent={"photo": "/assets/agents/matthew.webp", "name": "Matthew Pfohl"},
    )
    print("flipbooks written")


if __name__ == "__main__":
    main()
