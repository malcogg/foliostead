import type { BrochureDraft } from "./brochure-draft";
import { designTokens } from "./brochure-designs";
import { cleanCity, identityName, realFact } from "./brochure-facts";
import { formatPanelCount, readBookFormat, type BookFormat } from "./brochure-formats";
import { allowedPhotoSrc, type EditorPage, type EditorPhoto, type PageLayout, type SlotColor, type TextSlot } from "./editor-pages";
import type { LiveBook } from "./live-book";

function isBleedLike(layout: PageLayout) {
  return layout === "bleed" || layout === "hero" || layout === "cover";
}

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function slotColor(color: SlotColor, draft: BrochureDraft) {
  if (color === "accent") return draft.brand.colors.accent;
  if (color === "muted") return draft.brand.colors.muted;
  if (color === "orange") return "#FF5A1F";
  return draft.brand.colors.ink;
}

function slotHtml(slot: TextSlot, draft: BrochureDraft, tag: string, className: string) {
  if (!slot.text) return "";
  const style = [
    `color:${escapeHtml(slotColor(slot.color, draft))}`,
    slot.bold ? "font-weight:700" : "",
    slot.italic ? "font-style:italic" : "",
    slot.align === "center" ? "text-align:center" : "",
  ]
    .filter(Boolean)
    .join(";");
  return `<${tag} class="${className}" style="${style}">${escapeHtml(slot.text)}</${tag}>`;
}

function photoHtml(photo: EditorPhoto) {
  if (!photo.src || !allowedPhotoSrc(photo.src)) return "";
  const caption =
    photo.showCaption && photo.caption.text
      ? `<figcaption>${escapeHtml(photo.caption.text)}</figcaption>`
      : "";
  return `<figure><img src="${escapeHtml(photo.src)}" alt="" style="object-position:${photo.cropX}% ${photo.cropY}%;transform:scale(${photo.cropZoom})">${caption}</figure>`;
}

function pageHtml(page: EditorPage, draft: BrochureDraft, pageNumber: number, pageCount: number) {
  const visiblePhotos = isBleedLike(page.layout) ? page.photos.slice(0, 1) : page.photos;
  const photos = visiblePhotos.map(photoHtml).filter(Boolean).join("");
  const stats = page.stats
    .filter((stat) => realFact(stat.value.text))
    .map(
      (stat) =>
        `<div class="pg-stat">${slotHtml(stat.value, draft, "b", "pg-stat-value")}${slotHtml(stat.label, draft, "span", "pg-stat-label")}</div>`,
    )
    .join("");
  const body = page.body.map((slot) => slotHtml(slot, draft, "p", "pg-body")).join("");
  const hidePhotos = page.layout === "text" || page.layout === "stats";
  const photoCount = visiblePhotos.filter((photo) => photo.src && allowedPhotoSrc(photo.src)).length;
  return `<article class="pg" data-layout="${page.layout}" data-design="${draft.style.design}" data-photos="${photoCount}">
    <header class="pg-head">${slotHtml(page.headerLeft, draft, "span", "")}${slotHtml(page.headerMid, draft, "span", "")}${slotHtml(page.headerRight, draft, "span", "")}</header>
    <div class="pg-copy">${slotHtml(page.kicker, draft, "div", "pg-kicker")}${slotHtml(page.heading, draft, "h2", "pg-heading")}${body}</div>
    ${hidePhotos ? "" : `<div class="pg-photos">${photos}</div>`}
    <div class="pg-stats">${stats}</div>
    <footer class="pg-foot"><b>${escapeHtml(page.headerLeft.text)}</b><span>${escapeHtml(page.headerRight.text)}</span><span>${String(pageNumber).padStart(2, "0")} / ${String(pageCount).padStart(2, "0")}</span></footer>
  </article>`;
}

function whoHtml(draft: BrochureDraft) {
  const name = identityName(draft.brand);
  if (!name) return `<div class="top"></div>`;
  const addr = [draft.streetAddress, draft.price].filter(Boolean).join(" · ");
  const mark = escapeHtml(name.trim()[0]!.toUpperCase());
  return `<div class="top"><div class="who" id="who"><button type="button" class="who-btn who-mark" aria-expanded="false" aria-controls="whoCard" aria-label="${escapeHtml(name)}">${mark}</button><div class="who-card" id="whoCard" hidden><div class="who-copy"><b>${escapeHtml(name)}</b><span class="who-addr">${escapeHtml(addr)}</span></div></div></div></div>`;
}

function faceHtml(page: string | null, side: "front" | "back") {
  if (!page) return `<div class="face ${side}" style="visibility:hidden"></div>`;
  return `<div class="face ${side}"><div class="pg-fit">${page}</div></div>`;
}

/** Pair pages as turning leaves: leaf k is pages[2k] on the front and pages[2k+1] on the back. */
export function leavesHtml(pages: string[]) {
  if (!pages.length) return "";
  const leaves: [string | null, string | null][] = [];
  for (let i = 0; i < pages.length; i += 2) {
    leaves.push([pages[i] ?? null, pages[i + 1] ?? null]);
  }
  return leaves
    .map((leaf, index) => {
      const front = leaf[0];
      const back = leaf[1];
      return `<div class="leaf" style="z-index:${leaves.length - index}">${faceHtml(front, "front")}${faceHtml(back, "back")}</div>`;
    })
    .join("");
}

export function lastTurnIndex(pageCount: number) {
  const leaves = Math.ceil(pageCount / 2);
  return pageCount % 2 === 0 ? leaves : Math.max(0, leaves - 1);
}

function escapeJsonLd(value: string) {
  return value
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

function jsonLdHtml(book: LiveBook) {
  const { draft, slug } = book;
  const name = draft.streetAddress.trim();
  const city = cleanCity(draft.city);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["RealEstateListing", "CreativeWork"],
    name: name || "Foliostead",
    url: `https://www.foliostead.app/b/${encodeURIComponent(slug)}`,
  };
  if (draft.facts.description) data.description = draft.facts.description;
  if (city || draft.streetAddress) {
    data.contentLocation = {
      "@type": "Place",
      ...(draft.streetAddress ? { name: draft.streetAddress } : {}),
      ...(city ? { address: city } : {}),
    };
  }
  if (draft.price) data.offers = { "@type": "Offer", price: draft.price };
  const beds = realFact(draft.facts.beds);
  const baths = realFact(draft.facts.baths);
  const sqft = realFact(draft.facts.sqft);
  const facts = [beds && `${beds} beds`, baths && `${baths} baths`, sqft && `${sqft} sq ft`]
    .filter(Boolean)
    .join(" · ");
  if (facts) data.disambiguatingDescription = facts;
  const agent = identityName(draft.brand);
  if (agent) data.creator = { "@type": "Person", name: agent };
  return `<script type="application/ld+json">${escapeJsonLd(JSON.stringify(data))}</script>`;
}

const PAGE_CSS = `
:root{--ink:#16191C;--accent:#2F5D50;--paper:#F7F6F2}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,-apple-system,"Segoe UI",sans-serif;background:#ECEBE7;color:var(--ink);min-height:100vh}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 28px}
.stage{display:flex;justify-content:center;align-items:center;padding:8px 20px 0;perspective:2600px}
.book{position:relative;width:min(1400px,94vw);aspect-ratio:2112/816;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.1,.2,1)}
.book.closed{transform:translateX(-25%)}
.book.shut{transform:translateX(25%)}
.book::after{content:"";position:absolute;top:0;bottom:0;left:50%;width:22px;margin-left:-11px;pointer-events:none;z-index:30;background:linear-gradient(90deg,rgba(22,16,12,.2),rgba(22,16,12,0) 42%,rgba(22,16,12,0) 58%,rgba(22,16,12,.2))}
.book.closed::after,.book.shut::after{opacity:0}
.leaf{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:left center;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.1,.2,1)}
.leaf.flipped{transform:rotateY(-180deg)}
.face{position:absolute;inset:0;backface-visibility:hidden;overflow:hidden;background:#FAF8F3;box-shadow:0 20px 50px -20px rgba(0,0,0,.35)}
.face.front{border-radius:0 12px 12px 0}
.face.back{transform:rotateY(180deg);border-radius:12px 0 0 12px}
.pg-fit{width:1056px;height:816px;transform-origin:top left}
.pg{width:1056px;height:816px;display:grid;grid-template-columns:390fr 666fr;grid-template-rows:56px 1fr 112px 50px;gap:0 40px;padding:0 48px;background:#FAF8F3;color:#101B3A}
.pg[data-layout=text],.pg[data-layout=stats],.pg[data-layout=back],.pg[data-layout=gallery],.pg[data-layout=plan]{grid-template-columns:1fr}
.pg[data-design=minimal]{background:#fff;padding:0 56px}
.pg[data-design=minimal] .pg-heading,.pg[data-design=minimal] .pg-foot b,.pg[data-design=minimal] .pg-stat-value{font-family:Inter,-apple-system,"Segoe UI",sans-serif}
.pg[data-design=minimal] .pg-head,.pg[data-design=minimal] .pg-foot{border-color:rgba(16,27,58,.10)}
.pg[data-design=heritage]{background:#F3EDE3;padding:0 44px}
.pg[data-design=heritage] .pg-body{font-family:Georgia,serif}
.pg[data-design=heritage] .pg-head,.pg[data-design=heritage] .pg-foot{border-width:2px;border-color:rgba(16,27,58,.22)}
.pg[data-design=coastal]{background:#F4F7F6;padding:0 52px}
.pg[data-design=coastal] .pg-heading,.pg[data-design=coastal] .pg-foot b,.pg[data-design=coastal] .pg-stat-value{font-family:Inter,-apple-system,"Segoe UI",sans-serif}
.pg[data-design=coastal] .pg-head,.pg[data-design=coastal] .pg-foot{border-color:rgba(47,93,80,.18)}
.pg[data-layout=cover] .pg-heading,.pg[data-layout=hero] .pg-heading,.pg[data-layout=back] .pg-heading{font-size:52px}
.pg[data-layout=gallery] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.pg[data-layout=gallery][data-photos="1"] .pg-photos{grid-template-columns:1fr;grid-template-rows:1fr}
.pg[data-layout=gallery][data-photos="2"] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:1fr}
.pg[data-layout=gallery][data-photos="3"] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.pg[data-layout=gallery][data-photos="3"] .pg-photos figure:first-child{grid-row:span 2}
.pg[data-layout=plan] .pg-photos{grid-template-rows:1fr}
.pg[data-layout=plan] .pg-photos img{object-fit:contain;background:#fff}
.pg[data-layout=hero] .pg-copy,.pg[data-layout=cover] .pg-copy{margin-top:40px;align-self:start;border-radius:8px;background:rgba(250,248,243,.95);padding:28px}
.pg[data-layout=hero] .pg-photos,.pg[data-layout=cover] .pg-photos{position:absolute;inset:56px 0 50px;grid-template-rows:1fr;padding:0}
.pg[data-layout=hero] .pg-stats,.pg[data-layout=cover] .pg-stats{visibility:hidden}
.pg[data-layout=editorial]{grid-template-columns:1fr 1fr}
.pg-head,.pg-foot{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;font-size:10px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#5E6B66}
.pg-head{border-bottom:1px solid rgba(16,27,58,.14)}
.pg-foot{border-top:1px solid rgba(16,27,58,.14);letter-spacing:0;text-transform:none;font-size:11px}
.pg-foot b{font-family:Georgia,serif;font-size:14px;font-weight:500}
.pg-copy{position:relative;z-index:2;padding-top:40px}
.pg[data-layout=bleed] .pg-copy{margin-top:40px;align-self:start;border-radius:8px;background:rgba(250,248,243,.95);padding:28px}
.pg-kicker{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.pg-heading{margin:14px 0 22px;font-family:Georgia,serif;font-size:46px;font-weight:400;line-height:1.06;letter-spacing:-.01em}
.pg[data-layout=text] .pg-heading{font-size:60px}
.pg-body{margin:0 0 14px;font-size:14.5px;line-height:1.65;color:#2b3350}
.pg-photos{display:grid;grid-template-rows:1fr 1fr;gap:14px;padding-top:26px;min-height:0}
.pg[data-layout=bleed] .pg-photos{position:absolute;inset:56px 0 50px;grid-template-rows:1fr;padding:0}
.pg-photos figure{position:relative;margin:0;min-height:0;overflow:hidden;border-radius:6px}
.pg-photos img{width:100%;height:100%;object-fit:cover;display:block}
.pg-photos figcaption{position:absolute;left:12px;bottom:10px;border-radius:5px;background:rgba(16,27,58,.5);padding:4px 8px;font-size:11px;font-weight:600;color:#fff}
.pg-stats{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:24px;align-items:end;padding-bottom:16px}
.pg[data-layout=bleed] .pg-stats{visibility:hidden}
.pg-stat{display:flex;flex-direction:column;gap:4px;border-top:2px solid currentColor;padding-top:12px}
.pg-stat-value{font-family:Georgia,serif;font-size:30px;font-weight:400;line-height:1}
.pg-stat-label{font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#5E6B66}
.ctrl{display:flex;gap:10px;justify-content:center;align-items:center;padding:22px;flex-wrap:wrap}
.ctrl button,.ctrl a{height:44px;border-radius:999px;border:1px solid #d4d3ce;background:#fff;padding:0 18px;font:600 14px Inter,sans-serif;color:var(--ink);text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
.ctrl .arrow{width:44px;padding:0;justify-content:center}
.count{font:500 13px Inter,sans-serif;color:#6b6f75;min-width:60px;text-align:center}
.reader{display:none}
@media (max-width:760px){.stage,.ctrl.desk{display:none}.reader{display:flex;flex-direction:column;gap:14px;padding:6px 14px 100px}.reader .fit{width:100%;aspect-ratio:1056/816;overflow:hidden;border-radius:12px;box-shadow:0 10px 30px -14px rgba(0,0,0,.4)}.reader .pg{margin:0}.ctrl.mob{position:fixed;left:0;right:0;bottom:0;background:rgba(236,235,231,.92);backdrop-filter:blur(10px);padding:12px;z-index:15}}
@media (min-width:761px){.ctrl.mob{display:none}}
.fold-stage{display:flex;justify-content:center;padding:12px 20px 0;perspective:2200px}
.fold{display:flex;transform-style:preserve-3d;height:min(62vh,560px);width:min(1180px,94vw)}
.fold .panel{flex:1;position:relative;height:100%;transform-style:preserve-3d;transition:transform .85s cubic-bezier(.3,.1,.2,1);background:#FAF8F3;box-shadow:0 18px 40px -22px rgba(0,0,0,.4);overflow:hidden}
.fold .panel:before{content:"";position:absolute;inset:0 auto 0 0;width:14px;pointer-events:none;background:linear-gradient(90deg,rgba(22,16,12,.18),rgba(22,16,12,0));z-index:3}
.fold .panel .pg-fit{width:1056px;height:816px;transform-origin:top left}
.fold:not(.open){width:min(420px,86vw);position:relative}
.fold:not(.open) .panel{position:absolute;inset:0;width:100%}
.fold:not(.open) .panel:first-child{transform:none;z-index:5}
.fold.trifold .panel:nth-child(1),.fold.gatefold .panel:nth-child(1),.fold.accordion .panel:nth-child(odd),.fold.double-gatefold .panel:nth-child(-n+2){transform-origin:right center}
.fold.trifold .panel:nth-child(3),.fold.gatefold .panel:nth-child(3),.fold.accordion .panel:nth-child(even),.fold.double-parallel .panel,.fold.double-gatefold .panel:nth-child(n+4){transform-origin:left center}
.fold:not(.open) .panel:nth-child(2){transform:rotateY(-16deg);z-index:4}
.fold:not(.open) .panel:nth-child(3){transform:rotateY(16deg);z-index:3}
.fold:not(.open) .panel:nth-child(4){transform:rotateY(-22deg);z-index:2}
.fold:not(.open) .panel:nth-child(5){transform:rotateY(22deg);z-index:1}
.fold.open{width:min(1180px,94vw)}
.fold.open .panel{position:relative;transform:none}
.fold.french.open{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;width:min(920px,92vw);height:min(72vh,680px)}
.fold.french .panel:nth-child(1){transform-origin:right center}
.fold.french .panel:nth-child(2){transform-origin:left center}
.fold.french .panel:nth-child(3){transform-origin:center top}
.fold.french .panel:nth-child(4){transform-origin:center top}
.fold.french:not(.open) .panel:nth-child(2){transform:rotateY(-18deg)}
.fold.french:not(.open) .panel:nth-child(3){transform:rotateX(-18deg)}
.fold.french:not(.open) .panel:nth-child(4){transform:rotateX(-18deg) rotateY(-12deg)}
.fold[hidden]{display:none!important}
@media (max-width:760px){.fold-stage,.ctrl.fold-desk{display:none}}
`;

const FOLD_JS = `
const folds=[...document.querySelectorAll('.fold')];
let at=0;
function current(){return folds[at]}
function fit(){
  document.querySelectorAll('.fold .panel').forEach(panel=>{
    const page=panel.querySelector('.pg');
    if(!page)return;
    const s=panel.clientWidth/1056;
    page.style.transformOrigin='top left';
    page.style.transform='scale('+s+')';
  });
  document.querySelectorAll('.reader .fit').forEach(box=>{
    const page=box.querySelector('.pg');
    if(!page)return;
    const s=box.clientWidth/1056;
    page.style.transformOrigin='top left';
    page.style.transform='scale('+s+')';
  });
}
function show(){folds.forEach((fold,i)=>{fold.hidden=i!==at});fit()}
function unfold(){current().classList.add('open');fit()}
function refold(){current().classList.remove('open');fit()}
function next(){if(at<folds.length-1){at++;show()}}
function prev(){if(at>0){at--;show()}}
document.getElementById('unfold').onclick=unfold;
document.getElementById('refold').onclick=refold;
const nextBtn=document.getElementById('fold-next');
const prevBtn=document.getElementById('fold-prev');
if(nextBtn)nextBtn.onclick=next;
if(prevBtn)prevBtn.onclick=prev;
addEventListener('resize',fit);
show();
`;

function foldHtml(format: BookFormat, rendered: string[]) {
  const size = formatPanelCount(format) || rendered.length || 1;
  const sheets: string[][] = [];
  for (let i = 0; i < rendered.length; i += size) sheets.push(rendered.slice(i, i + size));
  if (!sheets.length) sheets.push([]);
  return `<div class="fold-stage">${sheets
    .map((sheet, index) => {
      const panels = sheet.map((page) => `<div class="panel"><div class="pg-fit">${page}</div></div>`).join("");
      return `<div class="fold ${format}" id="${index === 0 ? "fold" : `fold-${index}`}"${index ? " hidden" : ""}>${panels}</div>`;
    })
    .join("")}</div>`;
}

function headHtml(book: LiveBook, extraCss: string) {
  const { draft } = book;
  const title = draft.streetAddress.trim()
    ? `${escapeHtml(draft.streetAddress.trim())} — Foliostead`
    : "Foliostead";
  const accent = escapeHtml(draft.brand.colors.accent);
  const tokens = designTokens(draft.style.design);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><title>${title}</title>${jsonLdHtml(book)}<style>:root{--accent:${accent};--paper:${tokens.paper}}${PAGE_CSS}${extraCss}</style><link rel="stylesheet" href="/assets/viewer-chrome.css"></head>`;
}

const TURN_JS = `
const book=document.getElementById('book');
const stage=document.querySelector('.stage');
const leaves=[...book.querySelectorAll('.leaf')];
const pages=${"PAGES"};
const last=${"LAST"};
let at=0;const count=document.getElementById('count');
function fit(){
  const face=book.querySelector('.face');
  if(face){const s=face.clientWidth/1056;book.querySelectorAll('.pg-fit').forEach(el=>{el.style.transform='scale('+s+')'});}
  document.querySelectorAll('.reader .fit').forEach(box=>{
    const page=box.querySelector('.pg');
    if(!page)return;
    const s=box.clientWidth/1056;
    page.style.transformOrigin='top left';
    page.style.transform='scale('+s+')';
  });
}
function draw(){
  leaves.forEach((l,i)=>{const f=i<at;l.classList.toggle('flipped',f);l.style.zIndex=f?String(i+1):String(leaves.length-i)});
  book.classList.toggle('closed',at===0);
  book.classList.toggle('shut',at>=leaves.length);
  if(at===0)count.textContent='Cover';
  else if(at>=leaves.length)count.textContent=pages+' / '+pages;
  else{const left=at*2;const right=left+1;count.textContent=(right<=pages?left+'-'+right:left)+' / '+pages;}
}
function next(){if(at<last){at++;draw()}}
function prev(){if(at>0){at--;draw()}}
document.getElementById('next').onclick=next;
document.getElementById('prev').onclick=prev;
addEventListener('keydown',e=>{if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev()});
let x0=null,moved=false;
stage.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
stage.addEventListener('pointermove',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>8)moved=true});
stage.addEventListener('pointerup',e=>{
  if(x0==null)return;
  const dx=e.clientX-x0;x0=null;
  if(Math.abs(dx)>40){if(dx<0)next();else prev();return}
  if(moved)return;
  const box=book.getBoundingClientRect();
  if(e.clientX>box.left+box.width/2)next();else prev();
});
addEventListener('resize',fit);
fit();draw();
`;

/** Public flipbook HTML for a live self-serve book. Every stored string is escaped. */
export function liveBookHtml(book: LiveBook) {
  const { draft, pages } = book;
  const rendered = pages.map((page, index) => pageHtml(page, draft, index + 1, pages.length));
  const reader = rendered.map((page) => `<div class="fit">${page}</div>`).join("");
  const format = readBookFormat(draft.style.format);
  if (format !== "flipbook") {
    return `${headHtml(book, "")}<body>
${whoHtml(draft)}
${foldHtml(format, rendered)}
<div class="ctrl desk fold-desk"><button type="button" id="fold-prev">Previous sheet</button><button type="button" id="unfold">Unfold</button><button type="button" id="refold">Refold</button><button type="button" id="fold-next">Next sheet</button></div>
<div class="reader">${reader}</div>
<div class="ctrl mob"></div>
<script>${FOLD_JS}</script><script src="/assets/qr.js"></script><script src="/assets/viewer-chrome.js"></script></body></html>`;
  }
  const script = TURN_JS.replace("PAGES", String(pages.length)).replace("LAST", String(lastTurnIndex(pages.length)));
  return `${headHtml(book, "")}<body>
${whoHtml(draft)}
<div class="stage"><div class="book closed" id="book">${leavesHtml(rendered)}</div></div>
<div class="ctrl desk"><button class="arrow" id="prev" aria-label="Previous">←</button><span class="count" id="count"></span><button class="arrow" id="next" aria-label="Next">→</button></div>
<div class="reader">${reader}</div>
<div class="ctrl mob"></div>
<script>${script}</script><script src="/assets/qr.js"></script><script src="/assets/viewer-chrome.js"></script></body></html>`;
}
