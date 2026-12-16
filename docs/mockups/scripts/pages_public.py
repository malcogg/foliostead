from common import *

def homepage():
    strip = "".join(f'<div class="ph" style="height:150px;flex:1"><img src="{PH}{p}.webp" alt=""></div>' for p in ["water","living","kitchen","primary-sunset","marina","rooftop"])
    how = [("link","Paste or upload","A page you own, or your photos."),("check","Confirm facts","You check every fact before anything renders."),("book","Tell the story","Photos fall into chapters. Pick a look."),("share","Share, get leads","Link, QR, embed, PDF. Leads land in your dashboard.")]
    gets = [("book","Flipbook"),("file","Print PDF"),("qr","Link + QR"),("code","Embed"),("users","Lead forms"),("cube","3D walk add-on")]
    body = nav() + f'''
<section class="wrap" style="text-align:center;padding:64px 32px 36px;position:relative">
 <div style="position:absolute;inset:0;background:radial-gradient(600px 300px at 50% 35%,rgba(255,90,31,.10),transparent 70%);pointer-events:none"></div>
 <div class="eyebrow">Flipbook + PDF from one link</div>
 <h1 style="font-size:66px;margin-top:16px">Turn your listing into a<br><span class="accent it">brochure people read.</span></h1>
 <div class="card" style="max-width:720px;margin:32px auto 0;padding:8px;border-radius:99px;display:flex;gap:8px;align-items:center;box-shadow:0 20px 50px -25px rgba(12,13,15,.35)">
  <span style="padding-left:14px" class="muted">{ic("link")}</span><input class="input" style="border:0;height:48px;font-size:16px" value="https://www.{SRC_URL}" aria-label="Listing link">
  <a class="btn btn-accent btn-lg" href="02-import.html">Build my brochure {ic("arrowr",16)}</a></div>
 <div class="row" style="justify-content:center;margin-top:14px;gap:10px;font-size:13.5px"><a href="01-start.html#upload" class="row" style="gap:6px">{ic("upload",15)}<b>Or upload photos</b></a>{tip("Your own site, brokerage or IDX pages. We don’t import Zillow, Realtor.com, Redfin or Homes.com.")}<span class="muted">·</span><span class="muted">Free · no account to preview</span></div>
</section>
<section class="wrap" id="tour"><div class="card" style="padding:0;overflow:hidden;position:relative;height:430px;background:#0d0f12;border:0">
 <div style="position:absolute;inset:0;display:grid;place-items:center"><div class="spread" style="width:760px;height:360px;transform:perspective(1600px) rotateX(14deg)"><div class="ph" style="border-radius:0"><img src="{PH}living.webp" alt=""></div><div class="ph" style="border-radius:0"><img src="{PH}water.webp" alt=""></div></div></div>
 <div style="position:absolute;left:20px;top:20px;z-index:2" class="row"><span class="badge b-new">3D hero · Phase 4</span><button class="ib" type="button" style="color:#fff" data-tip="Photos scatter, snap into the brochure grid, the book opens and hands off to the live flipbook. three.js / R3F + GSAP. Static image until Phase 4." title="3D hero plan" aria-label="More info">{ic("info",14)}</button></div>
 <div style="position:absolute;right:24px;bottom:22px"><a class="chip" style="background:rgba(255,255,255,.12);color:#fff;text-decoration:none" href="#demos">Scroll {ic("download",14)}</a></div></div></section>
<section class="wrap mt48" id="demos"><h2>How it works</h2>
 <div class="grid g4 mt16">{"".join(f'<div class="card"><div class="row" style="gap:10px"><span class="accent">{ic(i,22)}</span><span class="eyebrow">0{n+1}</span></div><h3 class="mt12">{t}</h3><p class="small muted mt8">{d}</p></div>' for n,(i,t,d) in enumerate(how))}</div>
 <div class="row mt24" style="gap:8px">{strip}</div>
 <div class="row mt8 xs muted" style="gap:6px">Sample: {L["address"]} · {L["brokerage"]}</div></section>
<section class="wrap mt48"><h2>Every book includes</h2><div class="row wrap-r mt16" style="gap:10px">{"".join(f'<span class="pill" style="height:40px;padding:0 16px;font-size:14px;background:#fff;border:1px solid var(--line)">{ic(i,17)} {t}</span>' for i,t in gets)}</div></section>
<section class="wrap" style="padding:48px 32px 70px"><div class="card row between" style="background:var(--ink);color:#fff;border:0;padding:28px 32px"><h2 style="color:#fff">Bring the photos you already have.</h2><a class="btn btn-accent btn-lg" href="01-start.html">Start free {ic("arrowr",16)}</a></div></section>'''
    page("00", body)

def capture():
    tiers = [("image","Brochure stills","Always",["Wide corner shots","Level verticals, lights on","Originals, 2400 px+"]),("globe","360° panorama","Optional",["Tripod, room centre","Bracketed exposure","Nobody in frame"]),("cube","Walk capture","Add-on",["Slow 4K video or 30–64 photos","1x lens, no fisheye","Exposure + focus locked"])]
    steps = [("Prepare","All lights on, same blinds throughout, nothing moving. Note mirrors and TVs."),("Stills","Corners at chest height, verticals level. 1 exterior hero, 3–5 details."),("Loop 1 · facing in","Walk the perimeter slowly (~0.5 m/s), camera aimed at the room centre."),("Loop 2 · facing out","Inner loop aimed at the walls, then repeat at waist height for the floor."),("Doorways","Film each doorway walking in and out so rooms share views."),("Overlap","Neighbouring views share ~half the scene. 8–16 views per room."),("Upload by space","One folder or clip per space (Living, Kitchen…).")]
    body = nav() + f'''<section class="wrap" style="padding:40px 32px 70px">
<div class="grid g2" style="align-items:end"><div><div class="eyebrow">Capture guide</div><h1 class="mt12">Shoot once.<br>Get a brochure, a PDF<br>and a walk-through.</h1><div class="row mt16" style="gap:8px">{pill(ic("check",14)+" Real photos only","ok")}{tip("Foliostead never generates property imagery. Every pixel is a real photo or a real on-site capture.")}</div><div class="row mt24"><a class="btn btn-dark" href="#" data-toast="One-page PDF: generated in production">{ic("download",16)} One-page PDF</a><a class="btn" href="04-photos.html">Upload checks</a></div></div>{ph("living-2","ar32",None)}</div>
<div class="grid g3 mt48">{"".join(f'<div class="card"><div class="row between"><div class="row" style="gap:10px"><span class="accent">{ic(i,22)}</span><h3>{a}</h3></div>{pill(b,"on" if b=="Always" else "acc")}</div><div class="col mt12" style="gap:6px">{"".join(f"<div class=\"row small\" style=\"gap:8px\">{ic('check',14)}{x}</div>" for x in xs)}</div></div>' for i,a,b,xs in tiers)}</div>
<h2 class="mt48">Walk capture</h2>
<div class="grid g4 mt16">{"".join(f'<div class="card tight row" style="gap:12px"><b class="serif" style="font-size:28px;line-height:1;color:var(--accent)">{n+1}</b><b class="small" style="flex:1">{a}</b>{tip(b)}</div>' for n,(a,b) in enumerate(steps))}<div class="card tight row" style="gap:12px;background:var(--paper2)">{ic("alert",20)}<b class="small" style="flex:1">Weak spots</b>{tip("Plain walls, big windows, railings, plants, faces. Always do the low pass for the floor.")}</div></div>
<div class="alert a-info mt32 row" style="align-items:center">{ic("sparkles")}<div style="flex:1"><b style="display:inline">Auto-checks after upload</b> · blur, exposure, lens, coverage, overlap</div>{tip("Each check returns a plain fix, e.g. “Kitchen: too few floor views, re-shoot loop 2 low.” Scenes are labelled “3D captured on site”.","left")}</div>
</section>'''
    page("00b", body)

def pricing():
    rows = [("Import","Import one property","16"),("Build","Brochure page, standard","15 / page"),("Build","Premium template","+5 / page"),("Build","360° view (up to 4 panoramas)","40"),("Build","Print-ready PDF with bleed","25"),("Host","Live brochure (300 views/mo)","1 / day"),("Leads","Lead captured + first auto-reply","10"),("Leads","Follow-up email","1")]
    packs = [(10,"1,000",""),(20,"2,100","+5%"),(50,"5,500","+10%"),(100,"11,500","+15%"),(250,"30,000","+20%")]
    free = ["Every feature and flipbook style","Any length","Link, embed, QR","Matching PDF"]
    body = nav() + f'''<section class="wrap" style="padding:40px 32px 70px">
<div class="row" style="gap:10px"><div class="eyebrow">Pricing</div>{tip("1 credit = 1 cent. Credit prices are today’s pricing.html / v2.js, unchanged. Free plan updated 15 Dec 2026.")}</div><h1 class="mt12">Add money. Pay for what you make.</h1><div class="row mt12" style="gap:8px">{pill("1 credit = 1¢")}{pill("No subscription")}{pill("Credits never expire")}</div>
<div class="grid g3 mt32" style="align-items:stretch">
 <div class="card" style="border:2px solid var(--ink)"><div class="row between"><h3>Free</h3>{pill("Updated","acc")}</div><div class="serif mt8" style="font-size:40px">$0</div><div class="small"><b>200 credits / month</b></div><div class="col mt16" style="gap:7px">{"".join(f"<div class=\"row small\" style=\"gap:8px\">{ic('check',14)}{x}</div>" for x in free)}</div><div class="row mt16" style="gap:6px"><span class="xs muted">Other Free limits</span>{tip("Live books, views, leads, badge: open question for Michael.")}</div><a class="btn btn-dark btn-block mt16" href="01-start.html">Start free</a></div>
 <div class="card"><h3>Pay as you go</h3><div class="serif mt8" style="font-size:40px">from $10</div><div class="small"><b>Same features as Free</b></div><div class="row mt16" style="gap:6px"><span class="xs muted">Paid-only extras</span>{tip("Volume, branding removal, team, analytics: Michael’s call. Existing extras (follow-ups, custom domain, badge removal, Insights) stay per-action.")}</div><a class="btn btn-block mt24" href="10-checkout.html">Top up</a></div>
 <div class="card"><div class="row between"><h3>3D Walk add-on</h3>{pill("Proposal","acc")}</div><div class="serif mt8" style="font-size:40px">$49–99</div><div class="small"><b>per listing · not set</b></div><div class="row mt16" style="gap:6px"><span class="xs muted">From your on-site capture</span>{tip("Our cost ≈ $5–5.50 per space on World Labs Atlas, or GPU time open-source. Whether it stays paid is open.")}</div><a class="btn btn-block mt24" href="00b-capture-guide.html">Capture guide</a></div></div>
<div class="grid mt32" style="grid-template-columns:1.6fr 1fr;align-items:start"><div class="card" style="padding:6px 10px"><table class="t"><tr><th>Group</th><th>Action</th><th style="text-align:right">Credits</th></tr>{"".join(f"<tr><td class=small><span class=pill>{a}</span></td><td class=small>{b}</td><td class=small style=text-align:right><b>{c}</b></td></tr>" for a,b,c in rows)}</table></div>
<div class="col"><div class="card"><div class="row" style="gap:6px"><h3>This sample book</h3>{tip("Import 16 + 25 pages × 15 + PDF 25 = 416 credits. Then 1 credit a day while live.")}</div><div class="serif mt8" style="font-size:34px">416 cr <span class="muted" style="font-size:20px">$4.16</span></div></div>
<div class="card"><h3>Packs</h3><div class="col mt12" style="gap:6px">{"".join(f'<div class="kv"><b>&#36;{u}</b><span>{c} cr {pill(b,"ok") if b else ""}</span></div>' for u,c,b in packs)}</div></div></div></div>
</section>'''
    page("00c", body)
