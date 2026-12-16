import pages_public as P, pages_intake as I, pages_dash as D, pages_editor as E
from common import *
P.homepage(); P.capture(); P.pricing()
I.start(); I.failed(); I.importing(); I.review(); I.photos(); I.issues(); I.branding(); I.style(); I.addons(); I.preview(); I.account(); I.checkout(); I.checkout(True); I.publish()
D.brochures(); D.brochures(True); E.editor(); D.leads(); D.analytics(); D.brandkit(); D.jobs(); D.billing(); D.settings(); D.notifications()

groups = {}
for s in SCREENS: groups.setdefault(s[3], []).append(s)
def card(s):
    stem = s[1][:-5]
    mob = '<span class="pill">+ mobile</span>' if s[5] else ""
    return f'<a class="card" href="screens/{s[1]}" style="padding:0;overflow:hidden;text-decoration:none"><div style="aspect-ratio:16/10;background:var(--paper2);overflow:hidden"><img src="shots/{stem}-desktop.png" style="width:100%" alt=""></div><div style="padding:12px 14px"><div class="row between"><b class="serif" style="font-size:20px">{s[0]}</b>{BADGE[s[4]]}</div><div class="small mt8">{s[2]}</div><div class="row mt8 xs muted" style="gap:6px">{s[1]} {mob}</div></div></a>'
sections = "".join(f'<h2 class="mt48">{g}</h2><div class="grid g4 mt16">{"".join(card(s) for s in ss)}</div>' for g, ss in groups.items())
n_ex = sum(1 for s in SCREENS if s[4]=="ex"); n_new = sum(1 for s in SCREENS if s[4]=="new"); n_st = sum(1 for s in SCREENS if s[4]=="state")
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Foliostead · production mockups</title><link rel="icon" href="assets/favicon.svg"><link rel="stylesheet" href="assets/app.css" ></head><body>
<div class="wrap" style="padding:44px 32px 80px"><div class="row between wrap-r"><a class="logo" href="#"><i></i>Foliostead</a><div class="row"><a class="btn" href="mindmap.html">User-flow mind map</a><a class="btn" href="HANDOFF.html">Cursor handoff</a><a class="btn btn-dark" href="screens/00-homepage.html">Start click-through →</a></div></div>
<div class="eyebrow mt48">Production design package · 15 Dec 2026</div><h1 class="mt12">Self-serve flipbook + PDF,<br><span class="it accent">screen by screen, in build order.</span></h1>
<p class="muted mt16" style="max-width:760px">Clickable static mockups. Sample data is Matthew Pfohl’s {L["address"]} ({L["brokerage"]}); facts come only from the repo. Dashboard numbers and leads are illustrative. Every screen has Prev/Next in the top bar.</p>
<div class="row mt24 wrap-r" style="gap:8px">{BADGE["ex"]}<span class="small muted">{n_ex} improve something that exists today</span>{BADGE["new"]}<span class="small muted">{n_new} new</span>{BADGE["state"]}<span class="small muted">{n_st} empty/error states</span></div>
<div class="card mt24 small"><b>Flow:</b> 00 Homepage → 01 Source → 02 Import → 03 Details → 04 Photos & story → 05 Branding → 06 Style → 07 Add-ons → 08 Preview → <b>09 Account (gate)</b> → 10 Checkout → 11 Publish → 12–20 Dashboard. Live flipbook in 06/08/13 is the approved playground copied to <span class="kbd">flipbook-prototype/</span>.</div>
{sections}</div></body></html>'''
(ROOT / "index.html").write_text(html)
print("built", len(SCREENS))
