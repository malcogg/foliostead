# Shared shells for the Foliostead production mockups.
import pathlib, json
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
SC = ROOT / "screens"
PH = "../assets/photos/"

# Facts: only from the repo (story.js / alp pages / HANDOFF.md). Never invent.
L = dict(
  address="220 Lake Shore DR #1008", city="Lake Park, FL 33403", building="Nautilus 220 · South Building",
  price="$1,895,000", beds="3 + den", baths="3 full + 1 half", sqft="2,232", year="2025", ppsf="$849",
  hoa="$7,686 per quarter", mls="B26102093", agent="Matthew Pfohl", brokerage="Active Life Properties, LLC",
  office="561.220.2329", email="mpfohl@activelifeproperties.com",
  blurb="South Building residence 1008, beside Lake Park Harbor Marina, with the water on the balcony.",
)
SRC_URL = "activelifeproperties.com/listing/220-lake-shore-dr-1008"

# 16 real photos, in story order, by chapter
CHAPTERS = [
 ("Arrival", ["water"]),
 ("The residence", ["living", "living-2", "chair"]),
 ("Kitchen and den", ["kitchen", "den"]),
 ("The primary suite", ["primary-sunset", "primary", "bath", "tub", "bedroom", "twins"]),
 ("On the water", ["balcony", "marina"]),
 ("The community", ["pools", "rooftop"]),
 ("Details and contact", []),
]
LABEL = {"water":"Water view","living":"Living room","living-2":"Living room","chair":"The residence","kitchen":"Kitchen","den":"Den",
 "primary-sunset":"Primary bedroom","primary":"Primary bedroom","bath":"Primary bath","tub":"Bath","bedroom":"Bedroom","twins":"Bedroom",
 "balcony":"Balcony","marina":"Lake Park Harbor Marina","pools":"Community pools","rooftop":"Rooftop pool"}
ALL = [p for _, ps in CHAPTERS for p in ps]
DIMS = {}
for p in ALL:
    with Image.open(ROOT / "assets/photos" / (p + ".webp")) as im:
        DIMS[p] = im.size

SCREENS = [
 # id, file, title, group, badge, mobile
 ("00", "00-homepage.html", "Homepage", "Public", "ex", False),
 ("00b", "00b-capture-guide.html", "Capture guide", "Public", "new", False),
 ("00c", "00c-pricing.html", "Pricing", "Public", "ex", False),
 ("01", "01-start.html", "Paste link / upload start", "Intake", "ex", True),
 ("01e", "01e-import-failed.html", "State: import failed / unsupported source", "Intake", "state", False),
 ("02", "02-import.html", "Import in progress", "Intake", "new", False),
 ("03", "03-review.html", "Review details", "Intake", "new", False),
 ("04", "04-photos.html", "Photos and story", "Intake", "new", False),
 ("04e", "04e-photo-issues.html", "State: low-quality photos", "Intake", "state", False),
 ("05", "05-branding.html", "Branding", "Intake", "ex", False),
 ("06", "06-style.html", "Style and presentation", "Intake", "new", False),
 ("07", "07-addons.html", "Add-ons: 360° and 3D walk", "Intake", "new", False),
 ("08", "08-preview.html", "Preview: flipbook + PDF", "Intake", "ex", True),
 ("09", "09-account.html", "Create account (save and publish)", "Intake", "ex", False),
 ("10", "10-checkout.html", "Plan and checkout", "Intake", "ex", False),
 ("10e", "10e-payment-failed.html", "State: payment failed", "Intake", "state", False),
 ("11", "11-publish.html", "Publish and share", "Intake", "new", True),
 ("12", "12-brochures.html", "Dashboard: brochures", "Dashboard", "ex", True),
 ("12e", "12e-brochures-empty.html", "State: first visit, empty", "Dashboard", "state", False),
 ("13", "13-editor.html", "Brochure editor", "Dashboard", "new", False),
 ("14", "14-leads.html", "Leads", "Dashboard", "ex", False),
 ("15", "15-analytics.html", "Analytics", "Dashboard", "new", False),
 ("16", "16-brand-kit.html", "Brand kit", "Dashboard", "ex", False),
 ("17", "17-3d-jobs.html", "3D jobs and add-ons", "Dashboard", "new", False),
 ("18", "18-billing.html", "Billing and credits", "Dashboard", "ex", False),
 ("19", "19-settings.html", "Settings and team", "Dashboard", "new", False),
 ("20", "20-notifications.html", "Notifications center", "Dashboard", "new", False),
]
BADGE = {"ex": '<span class="badge b-ex">Existing · improved</span>', "new": '<span class="badge b-new">New</span>', "state": '<span class="badge b-state">State</span>'}

def idx(sid):
    return [s[0] for s in SCREENS].index(sid)

def proto(sid):
    i = idx(sid); s = SCREENS[i]
    prev = SCREENS[i-1][1] if i > 0 else "../index.html"
    nxt = SCREENS[i+1][1] if i < len(SCREENS)-1 else "../index.html"
    return f'''<div class="proto"><a href="../index.html">{ic("grid",14)} <span class="lbl">All screens</span></a><span class="num">{s[0]}</span><span class="lbl">{s[2]}</span>{BADGE[s[4]]}<span class="sp"></span><a class="lbl" href="../mindmap.html">Mind map</a><a class="lbl" href="../HANDOFF.html">Handoff</a><a href="{prev}">← Prev</a><a href="{nxt}">Next →</a></div>'''

def page(sid, body, extra_head=""):
    s = SCREENS[idx(sid)]
    html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{s[0]} {s[2]} · Foliostead mockups</title><link rel="icon" href="../assets/favicon.svg"><link rel="stylesheet" href="../assets/app.css">{extra_head}</head><body>{proto(sid)}{body}<script src="../assets/app.js"></script></body></html>'''
    (SC / s[1]).write_text(html)


# ---------- icons (lucide-style strokes) ----------
ICONS = {
 "home":'<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
 "book":'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 "users":'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7"/>',
 "calendar":'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 "zap":'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 "chart":'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 "palette":'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><path d="M12 21a2 2 0 0 1 0-4h2a3 3 0 0 0 3-3"/>',
 "cube":'<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
 "wallet":'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
 "settings":'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 "bell":'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
 "key":'<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2"/>',
 "plus":'<path d="M12 5v14M5 12h14"/>',
 "panel":'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
 "link":'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
 "upload":'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
 "download":'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
 "pen":'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
 "image":'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/>',
 "crop":'<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/>',
 "swap":'<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
 "trash":'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 "copy":'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
 "undo":'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 "redo":'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
 "eye":'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 "send":'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
 "share":'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 "qr":'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM17 17h4v4h-4"/>',
 "monitor":'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
 "phone":'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 "bold":'<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/>',
 "italic":'<path d="M19 4h-9M14 20H5M15 4 9 20"/>',
 "alignl":'<path d="M4 6h16M4 12h10M4 18h14"/>',
 "alignc":'<path d="M4 6h16M7 12h10M5 18h14"/>',
 "type":'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
 "layers":'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
 "layout":'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
 "sparkles":'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
 "info":'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
 "check":'<path d="m5 12 5 5L20 7"/>',
 "x":'<path d="M6 6l12 12M18 6 6 18"/>',
 "alert":'<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18v.01"/>',
 "left":'<path d="M15 18l-6-6 6-6"/>', "right":'<path d="m9 18 6-6-6-6"/>',
 "arrowl":'<path d="M19 12H5M11 6l-6 6 6 6"/>', "arrowr":'<path d="M5 12h14M13 6l6 6-6 6"/>',
 "search":'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 "more":'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 "grid":'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
 "mail":'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 "star":'<path d="m12 3 2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17l-5.5 3 1-6.1L3 9.5l6.3-.9z"/>',
 "globe":'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 "card":'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
 "refresh":'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
 "file":'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
 "max":'<path d="M8 3H3v5M21 8V3h-5M3 16v5h5M16 21h5v-5"/>',
 "target":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
 "move":'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
 "minus":'<path d="M5 12h14"/>',
 "lock":'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 "filter":'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
 "play":'<path d="M7 4v16l13-8z"/>',
 "rotate":'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
 "code":'<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
 "sun":'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
}
def ic(name, s=18):
    return f'<svg class="i" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'

def tipattrs(t, pos=""):
    p = f' data-tip-pos="{pos}"' if pos else ""
    return f'data-tip="{t}" title="{t}" aria-label="{t}"{p}'

def ibtn(icon, t, href=None, toast=None, cls="", pos="", extra=""):
    """Compact icon button with title + styled tooltip."""
    if href:
        return f'<a class="ibtn {cls}" href="{href}" {tipattrs(t,pos)} {extra}>{ic(icon)}</a>'
    tt = f' data-toast="{toast}"' if toast else ""
    return f'<button class="ibtn {cls}" type="button" {tipattrs(t,pos)}{tt} {extra}>{ic(icon)}</button>'

def tip(t, pos=""):
    """Small (i) button; hover/focus shows tooltip, click pins it."""
    p = f' data-tip-pos="{pos}"' if pos else ""
    return f'<button class="ib" type="button" data-tip="{t}" title="{t}" aria-label="More info"{p}>{ic("info",14)}</button>'

def ph(p, cls="ar43", tag=None, extra=""):
    t = f'<span class="tag">{tag}</span>' if tag else ""
    return f'<div class="ph {cls}"><img src="{PH}{p}.webp" alt="{LABEL.get(p,"")}" loading="lazy">{t}{extra}</div>'

def nav(cta=True):
    c = '<a class="btn btn-sm" href="09-account.html">Sign in</a><a class="btn btn-sm btn-dark" href="01-start.html">Start free</a>' if cta else ""
    return f'<div class="wrap"><div class="nav"><a class="logo" href="00-homepage.html"><i></i>Foliostead</a><div class="links"><a href="00-homepage.html#tour">Tour</a><a href="00-homepage.html#demos">Demos</a><a href="00b-capture-guide.html">Capture guide</a><a href="00c-pricing.html">Pricing</a><a href="#" data-toast="AI agents page: out of scope for this mockup">AI agents</a><a href="#" data-toast="FAQ page: out of scope for this mockup">FAQ</a></div>{c}</div></div>'

WZ = [("01","Source","01-start.html","link"),("02","Import","02-import.html","download"),("03","Details","03-review.html","file"),("04","Photos","04-photos.html","image"),("05","Branding","05-branding.html","palette"),("06","Style","06-style.html","sparkles"),("07","Add-ons","07-addons.html","cube"),("08","Preview","08-preview.html","eye"),("09","Account","09-account.html","users"),("10","Checkout","10-checkout.html","card"),("11","Publish","11-publish.html","send")]

def wizard(cur, main, back=None, nxt=None, nxt_label="Continue", foot_note=""):
    ci = [w[0] for w in WZ].index(cur)
    steps = "".join(f'<a class="st {"done" if i<ci else "cur" if i==ci else ""}" href="{w[2]}"><b>{ic("check",13) if i<ci else ic(w[3],14)}</b>{w[1]}</a>' for i, w in enumerate(WZ))
    mob = f'<div class="mbar"><a class="logo" href="00-homepage.html"><i></i></a><div style="flex:1"><div class="xs muted">{ci+1}/{len(WZ)} · {WZ[ci][1]}</div><div class="prog mt8"><i style="width:{int((ci+1)/len(WZ)*100)}%"></i></div></div><button class="btn btn-sm" type="button" data-toast="Draft saved">Save</button></div>'
    foot = ""
    if back or nxt:
        b = f'<a class="btn" href="{back}">{ic("arrowl",16)} Back</a>' if back else "<span></span>"
        n = f'<a class="btn btn-dark" href="{nxt}">{nxt_label} {ic("arrowr",16)}</a>' if nxt else ""
        foot = f'<div class="foot">{b}<span class="small muted">{foot_note}</span>{n}</div>'
    return f'''{mob}<div class="wz"><aside class="rail"><a class="logo" href="00-homepage.html" style="margin:0 0 18px 6px"><i></i>Foliostead</a>{steps}<div class="draft row" style="gap:8px"><span class="dot" style="color:var(--ok)"></span><span>Draft saved</span>{tip("Kept 7 days on this device. Sign in to keep it.", "top")}</div></aside><main>{main}{foot}</main></div>'''

SIDE = [("book","Brochures","12-brochures.html"),("users","Leads","14-leads.html"),("calendar","Showings","14-leads.html#showings"),("zap","Automations","14-leads.html#follow-ups"),("chart","Analytics","15-analytics.html"),("palette","Brand kit","16-brand-kit.html"),("cube","3D & add-ons","17-3d-jobs.html")]
SIDE2 = [("wallet","Billing","18-billing.html"),("settings","Settings","19-settings.html"),("key","API / MCP","19-settings.html#api"),("bell","Notifications","20-notifications.html")]

def sidebar(cur, empty=False):
    def it(icon, n, h):
        cnt = "" if empty else ('<span class="cnt">3</span>' if n == "Leads" else ('<span class="cnt">5</span>' if n == "Notifications" else ""))
        return f'<a class="it {"cur" if n==cur else ""}" href="{h}" {tipattrs(n,"right")}>{ic(icon)}<span class="lbl">{n}</span>{cnt}</a>'
    s1 = "".join(it(*x) for x in SIDE); s2 = "".join(it(*x) for x in SIDE2)
    bal = "200" if empty else "584"
    return f'''<aside class="side"><div class="shead"><a class="logo" href="12-brochures.html"><i></i><span class="lbl">Foliostead</span></a><button class="ibtn stoggle" type="button" data-act="side" {tipattrs("Collapse / expand sidebar","right")}>{ic("panel")}</button></div><a class="it new" href="01-start.html" {tipattrs("New brochure","right")}>{ic("plus")}<span class="lbl">New brochure</span></a>{s1}<div class="grp"><span class="lbl">Account</span></div>{s2}<div class="sfoot"><a class="it" href="18-billing.html" {tipattrs(bal+" credits","right")}>{ic("wallet")}<span class="lbl">{bal} cr</span></a><a class="it" href="19-settings.html" {tipattrs("Matthew Pfohl","right")}><img src="../assets/matthew.webp" class="av" alt=""><span class="lbl">Matthew Pfohl</span></a></div></aside>'''

def dash(cur, title, main, actions="", sample=True, empty=False, side_default="open", bare=False):
    smp = f'<span class="sample">Sample data</span>' if sample else ""
    bell = f'<a class="ibtn" href="20-notifications.html" {tipattrs("Notifications")}>{ic("bell")}{"" if empty else "<span class=dotn></span>"}</a>'
    mb = f'<div class="mbar"><button class="ibtn" type="button" data-act="menu" {tipattrs("Menu")}>{ic("panel")}</button><a class="logo" href="12-brochures.html"><i></i>Foliostead</a><span style="flex:1"></span>{bell}<a class="btn btn-sm btn-dark" href="01-start.html">{ic("plus",15)} New</a></div>'
    if bare:
        return f'{mb}<div class="ds" data-side-default="{side_default}" data-side-key="fs-side-{side_default}">{sidebar(cur, empty)}<div class="dmain">{main}</div></div>'
    return f'''{mb}<div class="ds" data-side-default="{side_default}">{sidebar(cur, empty)}<div class="dmain"><div class="top desk-only"><b>{title}</b>{smp}<span style="flex:1"></span>{actions}{bell}</div><main><div class="mobile-only" style="margin-bottom:14px"><h2>{title}</h2></div>{main}</main></div></div>'''

def cover_mini(w=280, wide=False):
    h = int(w*1056/816) if not wide else int(w*816/1056)
    return f'''<div class="bk" style="width:{w}px;height:{h}px"><div style="position:absolute;left:8%;top:9%;right:8%"><div class="bkeb">Lake Park, Florida · Nautilus 220</div><div class="d" style="font-size:{w*.2:.0f}px;line-height:1;margin-top:6px">#1008</div><div style="font-size:{w*.035:.1f}px;opacity:.8;margin-top:4px">{L["address"]} · {L["city"]}</div><div class="d" style="font-size:{w*.075:.0f}px;color:var(--gold);margin-top:8px">{L["price"]}</div></div><div style="position:absolute;left:0;right:0;bottom:0;height:42%"><img src="{PH}living.webp" style="width:100%;height:100%;object-fit:cover"></div></div>'''

def pill(t, k=""):
    return f'<span class="pill {k}">{t}</span>'
