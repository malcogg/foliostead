from common import *
PDF = "../flipbook-prototype/pdf/lake-shore-1008-story.pdf"
PDFP = "../flipbook-prototype/pdf/lake-shore-1008.pdf"

def hd(step, title, extra=""):
    return f'<div class="row between"><div><div class="eyebrow">{step}</div><h2 class="mt8">{title}</h2></div>{extra}</div>'

def phbox(p, style):
    return f'<div class="ph" style="{style}"><img src="{PH}{p}.webp" alt=""></div>'

def chk(t, on=True):
    return f'<label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" {"checked" if on else ""}> {t}</label>'

def start():
    need = [("link","A page you own, or photos"),("image","Originals, 2400 px+"),("users","Headshot, logo, contact"),("layout","Floor plan file (optional)"),("cube","360° / walk capture (optional)")]
    main = f'''{hd("Step 1","Where should we start?")}
<div class="grid mt24" style="grid-template-columns:1.6fr 1fr;align-items:start"><div class="card">
<div class="row" style="gap:6px" data-tabs="#src" role="tablist"><button class="chip on" data-tab="link" role="tab">{ic("link",14)} Paste a link</button><button class="chip" data-tab="upload" id="upload" role="tab">{ic("upload",14)} Upload</button><button class="chip" data-tab="manual" role="tab">{ic("pen",14)} Enter manually</button></div>
<div id="src" class="mt16">
 <div data-pane="link"><div class="row" style="gap:8px"><input class="input" value="https://www.{SRC_URL}" aria-label="Listing page link"><a class="btn btn-dark" href="02-import.html">Import</a></div>
  <div class="row mt12" style="gap:8px">{pill(ic("check",13)+" Your site · brokerage · IDX","ok")}{pill(ic("x",13)+" Zillow · Realtor.com · Redfin · Homes.com","err")}{tip("Their terms don’t allow importing. Paste your own page or upload instead.")}</div>
  <div class="mt16">{chk("I own this page or have rights to its photos and facts")}</div></div>
 <div data-pane="upload" hidden><div style="border:2px dashed var(--line2);border-radius:14px;padding:34px;text-align:center;background:var(--paper)"><div class="muted">{ic("upload",28)}</div><b class="mt8" style="display:block">Drop photos, fact sheet or floor plan</b><div class="xs muted mt8">JPG · PNG · WEBP · HEIC · PDF · MP4</div><button class="btn btn-sm mt12" type="button" data-toast="File picker opens here">Choose files</button></div></div>
 <div data-pane="manual" hidden><div class="grid g2"><div class="field"><label>Address</label><input class="input" placeholder="Street, city, ZIP"></div><div class="field"><label>Price</label><input class="input" placeholder="$"></div><div class="field"><label>Beds</label><input class="input"></div><div class="field"><label>Baths</label><input class="input"></div></div><a class="btn btn-sm mt12" href="03-review.html">Continue to details</a></div>
</div></div>
<div class="col"><div class="card"><h3>You’ll need</h3><div class="col mt12" style="gap:9px">{"".join(f'<div class="row small" style="gap:10px"><span class="muted">{ic(i,16)}</span>{t}</div>' for i,t in need)}</div></div>
<a class="card tight row" href="02-import.html" style="text-decoration:none;gap:10px">{ic("play",16)}<b class="small" style="flex:1">Try the sample · Lake Shore #1008</b>{ic("right",16)}</a>
<div class="row small" style="gap:8px"><span class="muted">Have an account?</span><a href="09-account.html"><b>Sign in</b></a></div></div></div>'''
    page("01", wizard("01", main, back="00-homepage.html", nxt="02-import.html", nxt_label="Import", foot_note="Charged only at publish"))

def failed():
    main = f'''{hd("Step 1","We couldn’t import that link.")}
<div class="grid g2 mt24"><div class="card"><div class="row" style="gap:8px">{pill(ic("x",13)+" Unsupported source","err")}{tip("Zillow, Realtor.com, Redfin and Homes.com don’t allow importing.")}</div><input class="input bad mt12" value="https://www.zillow.com/homedetails/…" aria-label="Link"><div class="row mt16"><a class="btn btn-dark btn-sm" href="01-start.html">Paste my own page</a><a class="btn btn-sm" href="01-start.html#upload">{ic("upload",15)} Upload photos</a></div></div>
<div class="card"><div class="row" style="gap:8px">{pill(ic("alert",13)+" Page blocked or timed out","warn")}{tip("Some sites block automated readers. Nothing charged; import credits refunded on failure (proposed).")}</div><div class="row mt12" style="gap:6px">{pill("Address")}{pill("Price")}{pill("6 photos")}<span class="xs muted">kept</span></div><div class="row mt16"><a class="btn btn-sm" href="02-import.html">{ic("refresh",15)} Try again</a><a class="btn btn-dark btn-sm" href="03-review.html">Continue with what we found</a></div></div></div>'''
    page("01e", wizard("01", main, back="01-start.html"))

def importing():
    steps = [("ok","Reading page"),("ok","Facts"),("ok","16 photos"),("ok","Agent + brokerage"),("run","Photo checks · 11/16"),("wait","Drafting story"),("wait","Property card")]
    mk = {"ok":f'<span style="color:var(--ok)">{ic("check",16)}</span>',"run":f'<span class="accent">{ic("refresh",16)}</span>',"wait":f'<span class="muted">{ic("minus",16)}</span>'}
    rows = "".join(f'<div class="{"" if s!="wait" else "muted"}">{mk[s]}<span class="small" style="{"font-weight:700" if s=="run" else ""}">{a}</span></div>' for s,a in steps)
    thumbs = "".join(f'<div class="ph" style="aspect-ratio:1;{"opacity:.35" if i>10 else ""}"><img src="{PH}{p}.webp" alt=""></div>' for i,p in enumerate(ALL))
    facts = [("Address",L["address"]),("Price",L["price"]),("Beds / baths",L["beds"]+" · "+L["baths"]),("Size",L["sqft"]+" sq ft · "+L["year"])]
    main = f'''{hd("Step 2","Pulling your listing in…", pill("~20–40 s") + tip("You can leave. We keep going and notify you.","left"))}
<div class="prog mt16"><i style="width:64%"></i></div>
<div class="grid mt24" style="grid-template-columns:1fr 1.5fr;align-items:start"><div class="card lst">{rows}</div>
<div class="card"><h3>Found</h3><div class="mt8">{"".join(f'<div class="kv"><span class="muted">{a}</span><b>{b}</b></div>' for a,b in facts)}</div><div class="grid mt16" style="grid-template-columns:repeat(8,1fr);gap:6px">{thumbs}</div></div></div>'''
    page("02", wizard("02", main, back="01-start.html", nxt="03-review.html", nxt_label="Review details", foot_note="Import · 16 cr at publish"))

def fld(lab, val, src="p", t=""):
    tag = {"p":'<span class="src">Page</span>',"m":'<span class="src m">Missing</span>',"u":'<span class="src u">You</span>'}[src]
    cls = " miss" if src=="m" else ""
    return f'<div class="field"><label class="row" style="gap:6px">{lab}{tag}{tip(t) if t else ""}</label><input class="input{cls}" value="{val}" placeholder="{"Optional" if src=="m" else ""}"></div>'

def review():
    facts = "".join([fld("Address", L["address"]), fld("City, ZIP", L["city"]), fld("Price", L["price"]), fld("Beds", L["beds"]), fld("Baths", L["baths"]), fld("Sq ft", L["sqft"]), fld("Built", L["year"]), fld("$/sq ft", L["ppsf"]), fld("HOA", L["hoa"]), fld("MLS #", L["mls"]), fld("Parking", "", "m", "Not on your page. Blank fields never print."), fld("Open house", "", "m")])
    feat = "".join(f'<span class="pill feat">{x}<button class="ib" type="button" data-dismiss=".feat" data-toast="Feature removed" title="Remove" aria-label="Remove">{ic("x",12)}</button></span>' for x in ["Miele appliances stay","Motorized shades","Custom primary closet","Beside the marina","Rooftop pool","Community pools","Furniture negotiable"])
    main = f'''{hd("Step 3","Check the facts", pill(ic("alert",13)+" 2 missing","warn") + tip("Nothing renders until you confirm. We never guess rooms, prices or places.","left"))}
<div class="grid mt24" style="grid-template-columns:1.5fr 1fr;align-items:start"><div class="col"><div class="card"><h3>Property</h3><div class="grid g3 mt12">{facts}</div></div>
<div class="card"><div class="row between"><h3>Description</h3><button class="btn btn-sm" type="button" data-toast="Rewrite queued · 3 cr">{ic("sparkles",15)} Rewrite · 3 cr</button></div><textarea class="input mt12" rows="3">{L["blurb"]} 3 bedrooms plus a den, 3 full baths and 1 half bath, 2,232 square feet, built in 2025.</textarea>
<div class="row wrap-r mt12" style="gap:6px">{feat}<button class="chip" type="button" data-toast="Add feature: type and press Enter">{ic("plus",13)} Add</button></div></div></div>
<div class="col"><div class="card"><div class="row" style="gap:10px"><img src="../assets/matthew.webp" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:center 18%"><div><b>{L["agent"]}</b><div class="xs muted">{L["brokerage"]}</div></div></div><div class="col mt12">{fld("Phone", L["office"])}{fld("Email", L["email"])}{fld("License #", "", "m", "Some states require it on marketing.")}</div></div>
<div class="card row between"><div class="row" style="gap:8px">{ic("layout")}<b class="small">Floor plan</b>{tip("Upload a file and a plan page is added. We never draw a plan from photos.")}</div><button class="btn btn-sm" type="button" data-toast="Upload a PDF or PNG plan">{ic("upload",15)} Upload</button></div>
<div class="card tight">{chk("I confirm these facts and photo rights", False)}</div></div></div>'''
    page("03", wizard("03", main, back="02-import.html", nxt="04-photos.html", nxt_label="Photos"))

def chapter_cols(issue_mode=False):
    out = []
    for ci,(name, ps) in enumerate(CHAPTERS):
        cards = "".join(f'<div class="ph" style="aspect-ratio:4/3" title="{LABEL[p]}"><img src="{PH}{p}.webp" alt="{LABEL[p]}">' + ('<span class="tag">★ Cover</span>' if p=="living" else "") + (f'<span class="q"><span class="pill warn" style="height:20px">{ic("alert",12)}</span></span>' if issue_mode else "") + '</div>' for p in ps) or f'<div class="xs muted row" style="gap:6px;padding:8px 0">{ic("file",14)} Facts + contact</div>'
        out.append(f'<div class="card tight"><div class="row between"><b class="small">{ci+1}. {name}</b><span class="xs muted">{len(ps)}</span></div><div class="grid mt8" style="grid-template-columns:1fr 1fr;gap:6px">{cards}</div></div>')
    return '<div class="grid mt16" style="grid-template-columns:repeat(4,1fr);align-items:start">' + "".join(out) + '</div>'

def photos():
    main = f'''{hd("Step 4","Your book, in chapters", '<button class="btn btn-sm" type="button" data-toast="File picker opens here">'+ic("upload",15)+' Add photos</button>')}
<div class="row wrap-r mt16" style="gap:8px">{pill("25 pages")}{pill("7 chapters")}{pill(ic("check",13)+" 16 placed","ok")}<a class="pill warn" href="04e-photo-issues.html" style="text-decoration:none">{ic("alert",13)} Print: 1024 px · review</a>{tip("Drag to reorder or move between chapters. ★ sets the cover. Blur/exposure here are mock results.")}</div>
<div class="row mt16" style="gap:18px"><span class="row small" style="gap:8px"><span class="tg on"></span>Chapters</span><span class="row small" style="gap:8px"><span class="tg on"></span>Full-bleed spreads</span></div>
{chapter_cols()}'''
    page("04", wizard("04", main, back="03-review.html", nxt="05-branding.html", nxt_label="Branding"))

def issues():
    def row(p):
        wide = DIMS[p][1] < DIMS[p][0]*0.6
        c = pill("16:9","warn") if wide else ""
        return f'<tr><td><div class="row"><div class="thumb"><img src="{PH}{p}.webp" alt=""></div><b class="small">{LABEL[p]}</b></div></td><td><div class="row" style="gap:6px">{pill(f"{DIMS[p][0]} px","warn")}{c}</div></td><td><button class="btn btn-sm" type="button" data-toast="Replace: pick the original file">{ic("refresh",15)} Replace</button></td></tr>'
    rows = "".join(row(p) for p in ["marina","pools","water","living","kitchen"])
    main = f'''{hd("Step 4","A few photos need a look")}
<div class="alert a-warn mt16 row" style="align-items:center">{ic("alert")}<div style="flex:1"><b style="display:inline">Fine on screen. Soft in print.</b></div>{tip("A letter-size spread prints ~5100 px wide at 300 dpi. Upload originals, or continue and the PDF is marked “screen quality”.","left")}</div>
<div class="card mt16" style="padding:6px 10px"><table class="t"><tr><th>Photo</th><th>Issue</th><th></th></tr>{rows}</table><div class="xs muted" style="padding:10px 12px">+ 11 more · same note</div></div>'''
    page("04e", wizard("04", main, back="04-photos.html", nxt="05-branding.html", nxt_label="Continue anyway"))

def sw(c, l, on=False):
    return f'<div class="opt col {"on" if on else ""}" style="gap:4px;align-items:center;border-radius:10px;padding:4px" title="{l} {c}"><span style="width:44px;height:44px;border-radius:10px;background:{c};border:1px solid var(--line2);display:block"></span><span class="xs muted">{l}</span></div>'

def branding():
    main = f'''{hd("Step 5","Make it yours", pill("Saved kit · Active Life"))}
<div class="grid mt24" style="grid-template-columns:1.3fr 1fr;align-items:start"><div class="col"><div class="card"><div class="grid g2"><div class="field"><label>Brokerage</label><input class="input" value="{L["brokerage"]}"></div><div class="field"><label>Name</label><input class="input" value="{L["agent"]}"></div><div class="field"><label>Phone</label><input class="input" value="{L["office"]}"></div><div class="field"><label>Email</label><input class="input" value="{L["email"]}"></div></div>
<div class="row mt16" style="gap:14px"><img src="../assets/matthew.webp" style="width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:center 18%"><div style="background:var(--navy);border-radius:10px;padding:8px 12px"><img src="../assets/active-life.webp" style="height:36px"></div><button class="btn btn-sm" type="button" data-toast="Upload headshot or logo">{ic("upload",15)} Replace</button></div></div>
<div class="card"><div class="row" style="gap:6px"><h3>Colors</h3>{tip("First row: this book’s palette. Second: Foliostead defaults.")}</div><div class="row mt12" style="gap:8px" data-pick>{sw("#FBFAF7","Paper",True)}{sw("#101B3A","Ink")}{sw("#B08D4C","Accent")}{sw("#F6F5F1","Paper 2")}{sw("#0C0D0F","Ink 2")}{sw("#FF5A1F","Accent 2")}</div></div>
<div class="card tight row between"><span class="small"><b>Save to brand kit</b></span><span class="tg on"></span></div></div>
<div class="card" style="display:grid;place-items:center;background:var(--paper2)">{cover_mini(300)}</div></div>'''
    page("05", wizard("05", main, back="04-photos.html", nxt="06-style.html", nxt_label="Style"))

TOG = [("theater","Theater mode","Book fills the screen; controls fade",True),("links","Interactive links","Tap-to-call, email, map, request",True),("wide","Wide format","Landscape spreads (Issuu-style)",True),("chapters","Story chapters","Contents, chapter cards, progress ribbon",True),("light","Reading light","Dim room, warm lamp, paper grain",True),("drag","Drag-to-turn","Page follows your finger",True),("motion","Photo motion","Very subtle zoom on real photos",False),("pdf","Matching PDF","Same story and layout as the PDF",True)]
def style():
    q = "&".join(f"{k}=1" for k,_,_,on in TOG if on and k != "links")
    togs = "".join(f'<div class="kv" style="align-items:center"><span class="row small" style="gap:6px">{n}{tip(d)}</span><span class="tg {"on" if on else ""}" aria-label="{n}"></span></div>' for k,n,d,on in TOG)
    lay = "".join(f'<div class="opt card tight col {"on" if sel else ""}" style="align-items:center;gap:8px"><span style="width:{w}px;height:{h}px;border:2px solid var(--ink);border-radius:4px;display:block"></span><b class="xs">{n}</b></div>' for n,w,h,sel in [("Portrait",40,52,False),("Wide story",62,48,True),("Cinematic",34,60,False)])
    main = f'''{hd("Step 6","How should it feel?", pill(ic("check",13)+" All included, Free too","ok"))}
<div class="grid mt24" style="grid-template-columns:330px 1fr;align-items:start"><div class="col"><div class="card"><h3>Layout</h3><div class="grid g3 mt12" data-pick>{lay}</div></div><div class="card"><div class="row" style="gap:6px"><h3>Presentation</h3>{tip("Page curl and photo depth aren’t offered yet.")}</div><div class="mt8">{togs}</div></div></div>
<div class="card" style="padding:10px"><iframe src="../flipbook-prototype/index.html?{q}&page=6" style="width:100%;height:600px;border:0;border-radius:10px;background:#111" title="Live flipbook preview"></iframe></div></div>'''
    page("06", wizard("06", main, back="05-branding.html", nxt="07-addons.html", nxt_label="Add-ons"))

def addons():
    spaces = [("Living","38 frames","ok","Draft ready"),("Kitchen","22 frames","warn","Re-shoot loop 2 low"),("Primary suite","—","","Not uploaded")]
    sp = "".join(f'<div><b class="small" style="width:110px">{a}</b><span class="xs muted" style="width:70px">{b}</span>{pill(d,c)}<span style="flex:1"></span><button class="btn btn-sm" type="button" data-toast="Upload capture for {a}">{ic("upload",15)} {"Upload" if not c else "Replace"}</button></div>' for a,b,c,d in spaces)
    main = f'''{hd("Step 7","Add a way to look around", pill("Optional"))}
<div class="grid g2 mt24" style="align-items:start"><div class="card"><div class="row between"><div class="row" style="gap:10px"><span class="accent">{ic("globe",22)}</span><h3>360° page</h3>{tip("Drag-to-look on a photo spread. Upload up to 4 true 360° panoramas for a full sphere.")}</div>{pill("40 cr")}</div>{phbox("living","height:150px;margin-top:14px")}<div class="row between mt16"><span class="small">Add to this book</span><span class="tg on" data-toast="360° page toggled"></span></div></div>
<div class="card"><div class="row between"><div class="row" style="gap:10px"><span class="accent">{ic("cube",22)}</span><h3>3D Walk</h3>{tip("A walkable Gaussian-splat page made only from your on-site capture. Labelled “3D captured on site”.")}</div>{pill("$49–99 · not set","acc")}</div><div class="lst mt12">{sp}</div><div class="row mt12" style="gap:8px">{pill(ic("refresh",13)+" Finishes after publish")}{tip("Refined runs take ~15–21 min. You get an email + alert. In the PDF it prints as the photo + a QR.")}<span style="flex:1"></span><a class="small" href="00b-capture-guide.html">Capture guide</a></div></div></div>'''
    page("07", wizard("07", main, back="06-style.html", nxt="08-preview.html", nxt_label="Preview"))

def preview():
    pdfp = "".join(f'<img src="../assets/pdf/story-0{i}.png" style="width:100%;border-radius:4px;box-shadow:0 4px 14px rgba(0,0,0,.12)" alt="PDF page {i}">' for i in range(1,7))
    fb = '<div class="card" style="padding:8px"><iframe src="../flipbook-prototype/index.html?wide=1&theater=1&light=1&chapters=1&drag=1&pdf=1&page=4" style="width:100%;height:560px;border:0;border-radius:10px" title="Flipbook preview"></iframe></div>'
    pdf = f'<div class="card"><div class="row between"><div class="row" style="gap:8px"><b class="small">PDF · 25 pages</b>{pill("Screen quality","warn")}</div><a class="btn btn-sm" href="{PDF}" target="_blank">{ic("download",15)} Open PDF</a></div><div class="grid mt12" style="grid-template-columns:1fr 1fr;gap:8px">{pdfp}</div></div>'
    phone = f'<div style="display:grid;place-items:center"><div style="width:300px;height:600px;border-radius:36px;border:10px solid #111;overflow:hidden;position:relative;background:#000">{phbox("water","position:absolute;inset:0;border-radius:0")}<div style="position:absolute;left:18px;right:18px;bottom:30px;color:#fff"><div class="bkeb">Chapter 1 · Arrival</div><div class="serif" style="font-size:26px;margin-top:6px">The water over the pool.</div></div></div></div>'
    checks = [("16 photos used"),("Facts confirmed"),("Agent card + form"),("No floor plan page")]
    main = f'''{hd("Step 8","Turn the pages", '<div class="row" style="gap:6px" data-tabs="#pv" role="tablist"><button class="chip on" data-tab="all" role="tab">Side by side</button><button class="chip" data-tab="fb" role="tab">'+ic("book",14)+' Flipbook</button><button class="chip" data-tab="pdf" role="tab">'+ic("file",14)+' PDF</button><button class="chip" data-tab="phone" role="tab">'+ic("phone",14)+' Phone</button></div>')}
<div class="row wrap-r mt16" style="gap:8px">{"".join(pill(ic("check",13)+" "+c,"ok") for c in checks)}</div>
<div id="pv" class="grid mt16" style="grid-template-columns:1.7fr 1fr;align-items:start"><div data-pane="fb">{fb}</div><div data-pane="pdf">{pdf}</div><div data-pane="phone" data-only hidden>{phone}</div></div>'''
    page("08", wizard("08", main, back="07-addons.html", nxt="09-account.html", nxt_label="Save and publish", foot_note="Preview is free"))

def account():
    pts = [("check","Draft, brand kit, photos kept"),("users","Leads + views in your dashboard"),("star","Free: every feature, 200 cr/mo")]
    main = f'''{hd("Step 9","Save it, then publish", tip("Gate sits after the free preview: the /b/ link, uploads, leads and billing need an owner.","left"))}
<div class="grid g2 mt24" style="align-items:start"><div class="col" style="gap:14px">{"".join(f'<div class="row" style="gap:12px"><span class="accent">{ic(i,20)}</span><b>{t}</b></div>' for i,t in pts)}{cover_mini(220)}</div>
<div class="card" style="max-width:420px"><h3>Create your account</h3><button class="btn btn-block mt16" type="button" data-toast="Google sign-in (Clerk) opens here"><b>G</b> Continue with Google</button><div class="row mt12 xs muted" style="justify-content:center">or</div><div class="col mt12"><div class="field"><label>Name</label><input class="input" value="{L["agent"]}"></div><div class="field"><label>Email</label><input class="input" value="{L["email"]}"></div><div class="field"><label>Password</label><input class="input" type="password" value="password123"></div></div><a class="btn btn-dark btn-block mt16" href="10-checkout.html">Create account</a><div class="row mt12 xs" style="gap:6px;justify-content:center"><span class="muted">Have one?</span><a href="12-brochures.html"><b>Sign in</b></a></div></div></div>'''
    page("09", wizard("09", main, back="08-preview.html"))

QUOTE = [("Import","16"),("25 pages × 15","375"),("Print PDF","25"),("360° page","40"),("Premium styles","Included"),("Free credits","−200")]
def quote_card():
    rows = "".join(f'<div class="kv"><span class="muted">{a}</span><b>{b}</b></div>' for a,b in QUOTE)
    return f'<div class="card"><div class="row" style="gap:6px"><h3>Quote</h3>{tip("456 credits total, then 1 cr/day while live. 3D Walk billed separately if kept paid.")}</div><div class="mt8">{rows}</div><div class="row between mt12"><b>Due now</b><span class="serif" style="font-size:28px">256 cr</span></div><div class="xs muted" style="text-align:right">$2.56</div></div>'

def checkout(failed=False):
    packs = "".join(f'<div class="opt card tight col {"on" if u==10 else ""}" style="align-items:center;gap:4px"><b>&#36;{u}</b><span class="xs muted">{c} cr</span>{pill(b,"ok") if b else ""}</div>' for u,c,b in [(10,"1,000",""),(20,"2,100","+5%"),(50,"5,500","+10%"),(100,"11,500","+15%"),(250,"30,000","+20%")])
    alert = f'<div class="alert a-err mt16 row" style="align-items:center">{ic("x")}<div style="flex:1"><b style="display:inline">Card declined.</b> Nothing charged · draft saved</div><button class="ib" type="button" data-dismiss=".alert" title="Dismiss" aria-label="Dismiss">{ic("x",12)}</button></div>' if failed else ""
    plans = f'<div class="grid g2" data-pick><div class="opt card tight on"><b>Free</b> {pill("current")}<div class="xs muted mt8">All features · 200 cr/mo</div></div><div class="opt card tight"><b>Pay as you go</b><div class="xs muted mt8">Same features · top up</div></div></div>'
    main = f'''{hd("Step 10","Payment didn’t go through" if failed else "Top up to publish", pill("Wallet · 200 cr"))}{alert}
<div class="grid mt24" style="grid-template-columns:1.5fr 1fr;align-items:start"><div class="col"><div class="card"><h3>Plan</h3><div class="mt12">{plans}</div></div>
<div class="card"><div class="row between"><h3>Pack</h3><a class="small" href="00c-pricing.html">Pricing</a></div><div class="grid mt12" style="grid-template-columns:repeat(5,1fr);gap:8px" data-pick>{packs}</div><div class="row between mt16"><span class="row small" style="gap:6px">Auto-refill{tip("Add $10 when the balance is under 100 credits.")}</span><span class="tg"></span></div></div>
<div class="card"><div class="row" style="gap:6px"><h3>Card</h3>{tip("Stripe Payment Element (new). Apple Pay / Google Pay where available.")}</div><div class="grid mt12" style="grid-template-columns:2fr 1fr 1fr"><input class="input {"bad" if failed else ""}" value="•••• •••• •••• {"0002" if failed else "4242"}" aria-label="Card"><input class="input" value="12 / 28" aria-label="Expiry"><input class="input" value="CVC" aria-label="CVC"></div>
<div class="row mt16"><a class="btn btn-accent" href="11-publish.html">{"Try again" if failed else "Pay $10.00 and publish"}</a>{'<a class="btn" href="12-brochures.html">Save draft</a>' if failed else ""}</div></div></div>
<div class="col">{quote_card()}<div class="xs muted row" style="gap:6px">{ic("lock",14)} After: 744 cr left</div></div></div>'''
    page("10e" if failed else "10", wizard("10", main, back="09-account.html"))

def publish():
    slug = "AQUf3k9Vb2xQmN0rT7ycZw~Hk2mP9sLq4WnX8vRt1dE0g"
    link = "foliostead.app/b/" + slug[:14] + "…"
    soc = "".join(f'<div class="col" style="gap:4px;align-items:center">{phbox(p, f"width:{w}px;height:{h}px")}<span class="xs muted">{l}</span></div>' for w,h,p,l in [(80,80,"living","1:1"),(80,100,"balcony","4:5"),(64,114,"water","9:16")])
    main = f'''<div class="alert a-ok row" style="align-items:center">{ic("check")}<b style="flex:1;display:inline">Published. Your flipbook and PDF are live.</b><a class="btn btn-sm" href="12-brochures.html">Dashboard</a></div>
<div class="grid mt24" style="grid-template-columns:1.5fr 1fr;align-items:start"><div class="col">
<div class="card row" style="gap:16px">{cover_mini(110)}<div style="flex:1"><h3>{L["address"]}</h3><div class="small muted">{L["price"]} · 25 pages</div><div class="row mt12" style="gap:6px"><input class="input" value="{link}" aria-label="Brochure link" readonly><button class="btn btn-dark btn-sm" type="button" data-copy="{link}">{ic("copy",15)} Copy</button>{tip("Private random link minted by POST /api/flipbook.","left")}</div></div></div>
<div class="card"><div class="row" style="gap:6px"><h3>Email a client</h3>{tip("Locked brochure email, subject = street address. Counts toward the ~90/day Resend cap.")}</div><div class="row mt12" style="gap:8px"><input class="input" placeholder="client@email.com" aria-label="To"><button class="btn btn-sm" type="button" data-toast="Sent (mock) · 1 of 90 today">{ic("send",15)} Send</button></div></div>
<div class="card"><div class="row between"><h3>Embed</h3><button class="btn btn-sm" type="button" data-copy="iframe embed code">{ic("code",15)} Copy code</button></div><div class="code mt12">&lt;iframe src="https://foliostead.app/b/{slug[:10]}…?embed=1" width="100%" height="640"&gt;&lt;/iframe&gt;</div></div></div>
<div class="col"><div class="card row between"><div class="row" style="gap:12px"><img src="../assets/qr.png" style="width:64px;height:64px" alt="QR"><b>QR code</b></div><div class="row" style="gap:6px"><button class="btn btn-sm" type="button" data-toast="QR PNG downloaded">PNG</button><button class="btn btn-sm" type="button" data-toast="QR SVG downloaded">SVG</button></div></div>
<div class="card"><h3>Downloads</h3><div class="col mt12" style="gap:8px"><a class="btn btn-sm" href="{PDF}" target="_blank">{ic("download",15)} PDF · wide story</a><a class="btn btn-sm" href="{PDFP}" target="_blank">{ic("download",15)} PDF · portrait</a></div></div>
<div class="card"><div class="row between"><h3>Social</h3><button class="btn btn-sm" type="button" data-toast="Social pack downloaded">{ic("download",15)} All</button></div><div class="row mt12" style="gap:12px;align-items:flex-end">{soc}</div></div>
<div class="row" style="gap:8px"><a class="btn btn-sm" href="15-analytics.html">{ic("chart",15)} Analytics</a><a class="btn btn-sm" href="13-editor.html">{ic("pen",15)} Edit</a></div></div></div>'''
    page("11", wizard("11", main))
