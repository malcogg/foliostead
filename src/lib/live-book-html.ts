import type { BrochureDraft } from "./brochure-draft";
import { readableOn } from "./brochure-contrast";
import { designTokens } from "./brochure-designs";
import { cleanCity, identityName, realFact } from "./brochure-facts";
import { formatPanelCount, readBookFormat, type BookFormat } from "./brochure-formats";
import { PAGE_CSS } from "./brochure-page-css";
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
  const paper = designTokens(draft.style.design).paper;
  if (color === "accent") return readableOn(draft.brand.colors.accent, paper);
  if (color === "muted") return readableOn(draft.brand.colors.muted, paper);
  if (color === "orange") return readableOn("#FF5A1F", paper);
  return readableOn(draft.brand.colors.ink, paper);
}

function slotHtml(slot: TextSlot, draft: BrochureDraft, tag: string, className: string) {
  if (!slot.text) return "";
  const style = [
    `color:${escapeHtml(slotColor(slot.color, draft))}`,
    slot.bold ? "font-weight:700" : "",
    slot.italic ? "font-style:italic" : "",
    slot.align === "center" ? "text-align:center" : "",
    slot.size ? `font-size:${1 + slot.size * 0.12}em` : "",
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
  const hidePhotos = page.layout === "text" || page.layout === "stats" || !photos;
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

const FOLD_JS = `
const folds=[...document.querySelectorAll('.fold')];
let at=0;
function current(){return folds[at]}
function fitBox(box,page){
  const s=Math.min(box.clientWidth/816,box.clientHeight/1056);
  page.style.transformOrigin='top left';
  page.style.transform='scale('+s+')';
  page.style.marginLeft=Math.max(0,(box.clientWidth-816*s)/2)+'px';
  page.style.marginTop=Math.max(0,(box.clientHeight-1056*s)/2)+'px';
}
function fit(){
  document.querySelectorAll('.fold .panel').forEach(panel=>{
    const page=panel.querySelector('.pg-fit');
    if(!page)return;
    fitBox(panel,page);
  });
  document.querySelectorAll('.reader .fit').forEach(box=>{
    const page=box.querySelector('.pg');
    if(!page)return;
    fitBox(box,page);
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
      const panels = sheet
        .map((page, panelIndex) => `<div class="panel"${index === 0 && panelIndex === 0 ? ' data-cover="true"' : ""}><div class="pg-fit">${page}</div></div>`)
        .join("");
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
  const small = escapeHtml(readableOn(tokens.small, tokens.paper));
  const body = escapeHtml(readableOn("#2b3350", tokens.paper));
  const designCss = `.pg,.pg[data-design]{background:${tokens.paper};padding:${tokens.padY} ${tokens.padX} 20px}.pg-heading{font-family:${tokens.heading};font-size:${tokens.headingSize}}.pg-body{font-family:${tokens.body};color:${body}}.pg-foot b,.pg-stat-value{font-family:${tokens.heading}}.pg-head{letter-spacing:${tokens.tracking};border-bottom:${tokens.rule}}.pg-head,.pg-foot,.pg-stat-label{color:${small}}.pg-photos figure{border-radius:${tokens.radius}}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><title>${title}</title>${jsonLdHtml(book)}<style>:root{--accent:${accent};--paper:${tokens.paper}}${PAGE_CSS}${designCss}${extraCss}</style><link rel="stylesheet" href="/assets/viewer-chrome.css"></head>`;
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
  if(face){const s=Math.min(face.clientWidth/816,face.clientHeight/1056);book.querySelectorAll('.pg-fit').forEach(el=>{el.style.transform='scale('+s+')'});}
  document.querySelectorAll('.reader .fit').forEach(box=>{
    const page=box.querySelector('.pg');
    if(!page)return;
    const s=Math.min(box.clientWidth/816,box.clientHeight/1056);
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
