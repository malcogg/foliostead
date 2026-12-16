from common import *

def editor():
    th = "".join(f'<button class="edth {"on" if i==6 else ""}" type="button" data-page="{i}" title="Page {i}" aria-label="Page {i}"><img src="../assets/pdf/th-{i:02d}.png" alt=""><span>{i}</span></button>' for i in range(1,26))
    picks = "".join(f'<button class="pk" type="button" data-src="{PH}{p}.webp" title="{LABEL[p]}" aria-label="Use {LABEL[p]}"><img src="{PH}{p}.webp" alt=""></button>' for p in ALL)
    E = 'contenteditable="true" spellcheck="false"'
    stats = [("3 + den","Bedrooms"),("3 + ½","Baths"),("2,232","Square feet"),("2025","Built"),("$849","Per sq ft")]
    pg = f'''<div class="pg lay-split" id="pg">
 <div class="pghead"><span {E} data-kind="Header">Active Life Properties</span><span {E} data-kind="Header">The residence</span><span {E} data-kind="Header">220 Lake Shore DR #1008</span></div>
 <div class="pgtext"><div class="pgk" {E} data-kind="Kicker">The residence</div><h2 class="pgh" {E} data-kind="Heading">The water is on the balcony.</h2>
  <p {E} data-kind="Body">3 bedrooms plus a den, 3 full baths and 1 half bath, 2,232 square feet, built in 2025.</p>
  <p {E} data-kind="Body">Miele appliances, motorized shades and the custom primary closet stay with the residence. Furniture is negotiable and is not in the price.</p></div>
 <div class="pgph"><figure class="edph" tabindex="0" aria-label="Photo: balcony. Click to swap or crop"><img src="{PH}balcony.webp" alt="Balcony"><figcaption {E} data-kind="Caption">Balcony with chairs</figcaption></figure>
  <figure class="edph" tabindex="0" aria-label="Photo: marina. Click to swap or crop"><img src="{PH}marina.webp" alt="Marina"><figcaption {E} data-kind="Caption">Lake Park Harbor Marina</figcaption></figure></div>
 <div class="pgstats">{"".join(f'<div><b {E} data-kind="Stat">{v}</b><span {E} data-kind="Label">{l}</span></div>' for v,l in stats)}</div>
 <div class="pgfoot"><b>Active Life</b><span>Sample · {L["address"]} · MLS {L["mls"]}</span><span>06 / 25</span></div>
</div>'''
    phone = f'<div class="edphone" id="phone" hidden><div class="ph" style="position:absolute;inset:0;border-radius:0"><img src="{PH}balcony.webp" alt=""></div><div class="edphone-t"><div class="bkeb">The residence</div><div class="serif" style="font-size:26px;margin-top:6px;line-height:1.1">The water is on the balcony.</div><div style="font-size:12px;opacity:.85;margin-top:8px">3 bedrooms plus a den · 2,232 sq ft</div></div></div>'
    lay = "".join(f'<button class="lay {"on" if k=="split" else ""}" type="button" data-lay="{k}" title="{n}" aria-label="{n}"><i class="l-{k}"></i><span>{n}</span></button>' for k,n in [("split","Text + photos"),("bleed","Full-bleed photo"),("text","Text only")])
    colors = "".join(f'<button class="sw" type="button" data-color="{c}" title="{n}" aria-label="{n}" style="background:{c}"></button>' for c,n in [("#101B3A","Ink"),("#B08D4C","Accent"),("#6B6E73","Muted"),("#FF5A1F","Foliostead orange")])
    main = f'''<div class="ed" id="ed">
<div class="edtop">
 {ibtn("arrowl","Back to brochures","12-brochures.html")}
 <div class="edtitle"><b>{L["address"]}</b>{pill('<span class="dot" style="color:var(--ok)"></span> Live',"ok")}<span class="edsaved xs muted" id="saved">{ic("check",13)} Saved</span></div>
 <span style="flex:1"></span>
 <div class="edgrp">{ibtn("undo","Undo (⌘Z)",extra='data-ed="undo"')}{ibtn("redo","Redo (⇧⌘Z)",extra='data-ed="redo"')}</div>
 <div class="edgrp">{ibtn("minus","Zoom out",extra='data-ed="zout"')}<button class="edzoom" type="button" data-ed="fit" data-tip="Fit to screen" title="Fit to screen" id="zl">Fit</button>{ibtn("plus","Zoom in",extra='data-ed="zin"')}</div>
 <div class="edgrp" data-tabs="" role="tablist">{ibtn("monitor","Desktop page",cls="on",extra='data-tab="desk" data-ed="desk"')}{ibtn("phone","Phone view",extra='data-tab="phone" data-ed="phone"')}</div>
 <span style="flex:1"></span>
 {ibtn("eye","Preview flipbook","08-preview.html")}{ibtn("share","Share · link, QR, embed","11-publish.html")}
 <button class="btn btn-sm btn-accent" type="button" data-toast="Changes are live · link unchanged">{ic("send",14)} Publish</button>
</div>
<div class="edbody">
 <div class="edthumbs" id="thumbs"><div class="edthl xs muted">Pages</div>{th}<button class="edadd" type="button" data-ed="add" {tipattrs("Add page","right")}>{ic("plus",16)}</button></div>
 <div class="edcanvas" id="cv">
  <div class="edstage" id="stage">{pg}<img class="pgimg" id="pgimg" alt="Page preview" hidden></div>
  {phone}
  <div class="edhint" id="hint" hidden>{ic("pen",13)} Inline editing is wired on page 6 in this mockup</div>
  <div class="pgbar">{ibtn("left","Previous page",extra='data-ed="prev"',pos="top")}<span class="small" id="pgn"><b>6</b> / 25</span>{ibtn("right","Next page",extra='data-ed="next"',pos="top")}<i class="sep"></i>{ibtn("layout","Page layout",extra='data-pop="layPop"',pos="top")}{ibtn("copy","Duplicate page",extra='data-ed="dup"',pos="top")}{ibtn("eye","Hide page in book",extra='data-ed="hide"',pos="top")}{ibtn("trash","Delete page",extra='data-ed="del"',pos="top")}
   <div class="pop" id="layPop" style="bottom:48px;left:50%;transform:translateX(-50%)"><div class="row" style="gap:6px">{lay}</div></div></div>
 </div>
 <div class="edrail">
  {ibtn("file","Facts · price, beds, HOA","03-review.html",pos="left")}
  {ibtn("image","Photos + chapters","04-photos.html",pos="left")}
  {ibtn("palette","Brand · colors, logo, contact","05-branding.html",pos="left")}
  {ibtn("sparkles","Style · theater, light, drag","06-style.html",pos="left")}
  {ibtn("cube","Add-ons · 360°, 3D walk","07-addons.html",pos="left")}
  <i class="sep"></i>
  {ibtn("chart","Analytics","15-analytics.html",pos="left")}
  {ibtn("settings","Brochure status",extra='data-pop="statusPop"',pos="left")}
  <div class="pop" id="statusPop" style="right:52px;top:250px;width:190px"><div class="xs muted" style="padding:4px 6px">Status</div><div class="col" style="gap:2px" data-pick><button class="edopt on" type="button" data-toast="Status: Live">{ic("globe",15)} Live</button><button class="edopt" type="button" data-toast="Status: Under contract">{ic("pen",15)} Under contract</button><button class="edopt" type="button" data-toast="Status: Sold">{ic("check",15)} Sold</button><button class="edopt" type="button" data-toast="Brochure archived">{ic("lock",15)} Archived</button></div></div>
 </div>
</div>
<div class="fmt" id="fmt" role="toolbar" aria-label="Text format">
 <button type="button" data-cmd="bold" {tipattrs("Bold (⌘B)","top")}>{ic("bold",16)}</button><button type="button" data-cmd="italic" {tipattrs("Italic (⌘I)","top")}>{ic("italic",16)}</button>
 <i class="sep"></i><button type="button" data-cmd="smaller" {tipattrs("Smaller","top")}>{ic("minus",16)}</button><span class="fmtk" id="fmtk">Body</span><button type="button" data-cmd="bigger" {tipattrs("Bigger","top")}>{ic("plus",16)}</button>
 <i class="sep"></i><button type="button" data-cmd="justifyLeft" {tipattrs("Align left","top")}>{ic("alignl",16)}</button><button type="button" data-cmd="justifyCenter" {tipattrs("Align center","top")}>{ic("alignc",16)}</button>
 <button type="button" data-cmd="color" {tipattrs("Text color","top")}><span class="fmtc"></span></button><button type="button" data-cmd="link" {tipattrs("Link","top")}>{ic("link",16)}</button>
 <i class="sep"></i><button type="button" data-cmd="rewrite" {tipattrs("Rewrite · 3 cr","top")}>{ic("sparkles",16)}</button>
 <div class="fmtcolors" id="fmtcolors" hidden>{colors}</div>
</div>
<div class="pop phpop" id="phpop" data-manual>
 <div class="row" style="gap:2px"><button class="ibtn" type="button" data-ph="swap" {tipattrs("Swap photo","top")}>{ic("swap")}</button><button class="ibtn" type="button" data-ph="crop" {tipattrs("Crop / reposition","top")}>{ic("crop")}</button><button class="ibtn" type="button" data-ph="upload" {tipattrs("Upload new","top")}>{ic("upload")}</button><button class="ibtn" type="button" data-ph="caption" {tipattrs("Show / hide caption","top")}>{ic("type")}</button><button class="ibtn" type="button" data-ph="remove" {tipattrs("Remove","top")}>{ic("trash")}</button></div>
 <div class="pkgrid" id="pkgrid" hidden>{picks}</div>
</div>
<div class="cropbar" id="cropbar" hidden><span class="small">{ic("move",15)} Drag to reposition · scroll to zoom</span><button class="btn btn-sm btn-accent" type="button" data-ph="done">Done</button></div>
</div>'''
    page("13", dash("Brochures", "Brochure editor", main, sample=False, side_default="collapsed", bare=True), extra_head='<script src="../assets/editor.js" defer></script>')
