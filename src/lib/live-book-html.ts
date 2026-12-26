import { createElement } from "react";
import { FlagshipPage } from "@/components/brochure/flagship-page";
import { renderFlagshipHtml } from "./render-flagship-html";
import type { BrochureDraft } from "./brochure-draft";
import { readableOn } from "./brochure-contrast";
import { tokensForStyle } from "./brochure-designs";
import { cleanCity, identityName, realFact } from "./brochure-facts";
import { isFoldFormat, readBookFormat } from "./brochure-formats";
import { FLAGSHIP_PAGE_CSS } from "./flagship-css";
import { FORMAT_CSS } from "./format-css";
import { formatSheetHtml } from "./format-html";
import { formatLayout } from "./format-layouts";
import { PAGE_CSS } from "./brochure-page-css";
import { allowedPhotoSrc, type EditorPage } from "./editor-pages";
import type { LiveBook } from "./live-book";

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function pageHtml(page: EditorPage, draft: BrochureDraft, pageNumber: number, pageCount: number) {
  return renderFlagshipHtml(
    createElement(FlagshipPage, {
      page,
      pageNumber,
      pageCount,
      draft,
      sample: draft.id === "local" || draft.sourceKind === "sample",
    }),
  );
}

function whoHtml(draft: BrochureDraft) {
  const name = identityName(draft.brand);
  if (!name) return `<div class="top"></div>`;
  const addr = [draft.streetAddress, draft.price].filter(Boolean).join(" · ");
  const mark = escapeHtml(name.trim()[0]!.toUpperCase());
  const headshot = draft.brand.headshotSrc && allowedPhotoSrc(draft.brand.headshotSrc) ? draft.brand.headshotSrc : "";
  const logo = draft.brand.logoSrc && allowedPhotoSrc(draft.brand.logoSrc) ? draft.brand.logoSrc : "";
  const face = headshot
    ? `<img src="${escapeHtml(headshot)}" alt="${escapeHtml(name)}">`
    : mark;
  const plate = logo ? `<span class="who-plate"><img src="${escapeHtml(logo)}" alt=""></span>` : "";
  return `<div class="top"><div class="who" id="who"><button type="button" class="who-btn${headshot ? "" : " who-mark"}" aria-expanded="false" aria-controls="whoCard" aria-label="${escapeHtml(name)}">${face}</button><div class="who-card" id="whoCard" hidden>${plate}<div class="who-copy"><b>${escapeHtml(name)}</b><span class="who-addr">${escapeHtml(addr)}</span></div></div></div></div>`;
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

const FORMAT_JS = `
const stage=document.querySelector('.format-stage');
const sheet=document.querySelector('.format-desk')||document.querySelector('.format-sheet');
const desk=document.querySelector('.format-desk');
const mob=document.querySelector('.format-mob');
function fit(){
  if(!stage||!sheet)return;
  const w=Number(sheet.dataset.w||816);
  const h=Number(sheet.dataset.h||1056);
  const mobile=window.matchMedia('(max-width:640px)').matches;
  if(mob)mob.hidden=!mobile;
  if(desk)desk.hidden=mobile;
  if(mobile&&mob)return;
  const box=stage.getBoundingClientRect();
  const s=Math.min((box.width-32)/w,(box.height-32)/h,1);
  sheet.style.transformOrigin='top left';
  sheet.style.transform='scale('+s+')';
  sheet.style.width=w+'px';
  sheet.style.height=h+'px';
  const fitBox=sheet.parentElement;
  if(fitBox&&fitBox.classList.contains('format-fit')){
    fitBox.style.width=(w*s)+'px';
    fitBox.style.height=(h*s)+'px';
  }
}
function show(side){
  document.querySelectorAll('[data-sheet-side]').forEach(el=>{el.hidden=el.getAttribute('data-sheet-side')!==side});
  document.querySelectorAll('[data-side-btn]').forEach(btn=>btn.setAttribute('aria-pressed', btn.getAttribute('data-side-btn')===side?'true':'false'));
  fit();
}
document.querySelectorAll('[data-side-btn]').forEach(btn=>{
  btn.addEventListener('click',()=>show(btn.getAttribute('data-side-btn')));
});
addEventListener('resize',fit);
show('outside');
`;

function formatBookHtml(book: LiveBook, format: ReturnType<typeof readBookFormat>) {
  const { draft, pages } = book;
  const layout = formatLayout(format);
  if (format === "single") {
    return `${headHtml(book, FORMAT_CSS)}<body${viewerBodyAttrs(draft)}>
${whoHtml(draft)}
<div class="format-stage">
  <div class="format-fit"><div class="format-sheet format-desk" data-w="${layout.w}" data-h="${layout.h}">${formatSheetHtml(draft, pages, "single", "outside", "desktop")}</div></div>
  <div class="format-mob" hidden>${formatSheetHtml(draft, pages, "single", "outside", "mobile")}</div>
</div>
<script>${FORMAT_JS}</script><script>${PREMIUM_JS}</script><script src="/assets/qr.js"></script><script src="/assets/viewer-chrome.js"></script></body></html>`;
  }
  return `${headHtml(book, FORMAT_CSS)}<body${viewerBodyAttrs(draft)}>
${whoHtml(draft)}
<div class="format-stage">
  <div class="format-fit"><div class="format-sheet" data-w="${layout.w}" data-h="${layout.h}">
    <div data-sheet-side="outside">${formatSheetHtml(draft, pages, format, "outside")}</div>
    <div data-sheet-side="inside" hidden>${formatSheetHtml(draft, pages, format, "inside")}</div>
  </div></div>
</div>
<div class="ctrl format-ctrl"><button type="button" data-side-btn="outside" aria-pressed="true">Outside</button><button type="button" data-side-btn="inside" aria-pressed="false">Inside</button></div>
<script>${FORMAT_JS}</script><script>${PREMIUM_JS}</script><script src="/assets/qr.js"></script><script src="/assets/viewer-chrome.js"></script></body></html>`;
}

function flagAttr(on: boolean) {
  return on ? "1" : "0";
}

function viewerBodyAttrs(draft: BrochureDraft) {
  const style = draft.style;
  return ` data-wide="${flagAttr(style.wide)}" data-theater="${flagAttr(style.theater)}" data-reading-light="${flagAttr(style.readingLight)}" data-chapters="${flagAttr(style.chapters)}" data-drag-turn="${flagAttr(style.dragTurn)}" data-photo-motion="${flagAttr(style.photoMotion)}" data-matching-pdf="${flagAttr(style.matchingPdf)}"`;
}

const PREMIUM_CSS = `
body[data-theater="1"]{background:#111318;color:#F5F3EE}
body[data-theater="1"] .top,body[data-theater="1"] .ctrl{color:#F5F3EE}
body[data-wide="0"] .book{width:min(920px,88vw)}
body[data-photo-motion="1"] .pg img{animation:folio-ken 18s ease-in-out infinite alternate}
@keyframes folio-ken{from{transform:scale(1)}to{transform:scale(1.04)}}
body[data-reading-light="1"] .folio-light{position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 40%,rgba(255,236,196,.18),transparent 55%);z-index:4}
.folio-chapters{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:8px 16px}
.folio-chapters button{height:28px;border-radius:999px;border:1px solid #d4d3ce;background:#fff;padding:0 10px;font:600 12px Inter,sans-serif}
`;

const PREMIUM_JS = `
(function(){
  var body=document.body;
  if(body.dataset.readingLight==='1'&&!document.querySelector('.folio-light')){
    var light=document.createElement('div');
    light.className='folio-light';
    body.appendChild(light);
  }
  if(body.dataset.chapters==='1'&&!document.querySelector('.folio-chapters')){
    var nav=document.createElement('div');
    nav.className='folio-chapters';
    nav.setAttribute('aria-label','Story chapters');
    document.querySelectorAll('.reader .pg, .face.front .pg').forEach(function(page,i){
      var btn=document.createElement('button');
      btn.type='button';
      btn.textContent=String(i+1);
      btn.addEventListener('click',function(){
        var fit=document.querySelectorAll('.reader .fit')[i];
        if(fit)fit.scrollIntoView({behavior:'smooth',block:'start'});
      });
      nav.appendChild(btn);
    });
    var top=document.querySelector('.top');
    if(top)top.after(nav);
  }
})();
`;

function headHtml(book: LiveBook, extraCss: string) {
  const { draft } = book;
  const title = draft.streetAddress.trim()
    ? `${escapeHtml(draft.streetAddress.trim())} — Foliostead`
    : "Foliostead";
  const accent = escapeHtml(draft.brand.colors.accent);
  const tokens = tokensForStyle(draft.style);
  const small = escapeHtml(readableOn(tokens.small, tokens.paper));
  const body = escapeHtml(readableOn("#2b3350", tokens.paper));
  const designCss = `.pg:not(.dark),.pg[data-design]:not(.dark){background:${tokens.paper}}.pg-heading{font-family:${tokens.heading}}.pg-body{font-family:${tokens.body};color:${body}}.pg-foot b,.pg-stat-value{font-family:${tokens.heading}}.pg-head{letter-spacing:${tokens.tracking}}.pg:not(.dark) .pg-head,.pg:not(.dark) .pg-foot,.pg:not(.dark) .pg-stat-label{color:${small}}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><title>${title}</title>${jsonLdHtml(book)}<style>:root{--accent:${accent};--paper:${tokens.paper}}${PAGE_CSS}${FLAGSHIP_PAGE_CSS}${designCss}${PREMIUM_CSS}${extraCss}</style><link rel="stylesheet" href="/assets/viewer-chrome.css"></head>`;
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
    page.style.marginLeft=Math.max(0,(box.clientWidth-816*s)/2)+'px';
    page.style.marginTop=Math.max(0,(box.clientHeight-1056*s)/2)+'px';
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
function turn(dir){
  const leaf=leaves[dir>0?at:at-1];
  if(!leaf)return;
  leaves.forEach(l=>{l.classList.remove('turning','under')});
  leaf.classList.add('turning');
  const under=leaves[dir>0?at+1:at-2];
  if(under)under.classList.add('under');
  if(dir>0)at++;else at--;
  draw();
  setTimeout(()=>{leaves.forEach(l=>l.classList.remove('turning','under'))},1050);
}
function next(){if(at<last)turn(1)}
function prev(){if(at>0)turn(-1)}
document.getElementById('next').onclick=next;
document.getElementById('prev').onclick=prev;
addEventListener('keydown',e=>{if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev()});
let x0=null,moved=false;
if(document.body.dataset.dragTurn!=='0'){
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
}
addEventListener('resize',fit);
fit();draw();
document.querySelectorAll('.back-qr').forEach(card=>{
  if(!window.folioQr)return;
  const box=card.querySelector('div');
  if(box)box.innerHTML=window.folioQr.svg(location.href);
});
document.querySelectorAll('[data-vellum-toggle]').forEach(btn=>{
  btn.addEventListener('pointerdown',e=>e.stopPropagation());
  btn.addEventListener('pointerup',e=>e.stopPropagation());
  btn.addEventListener('click',e=>{
    e.stopPropagation();
    const stage=btn.closest('.vellum-stage');
    const sheet=stage&&stage.querySelector('[data-vellum-sheet]');
    if(!sheet)return;
    const peeled=sheet.classList.toggle('peeled');
    btn.textContent=peeled?'Lower map':'Peel / Lift';
  });
});
`;

/** Public flipbook HTML for a live self-serve book. Every stored string is escaped. */
export function liveBookHtml(book: LiveBook) {
  const { draft, pages } = book;
  const rendered = pages.map((page, index) => pageHtml(page, draft, index + 1, pages.length));
  const reader = rendered.map((page) => `<div class="fit">${page}</div>`).join("");
  const format = readBookFormat(draft.style.format);
  if (format === "single" || isFoldFormat(format)) {
    return formatBookHtml(book, format);
  }
  const script = TURN_JS.replace("PAGES", String(pages.length)).replace("LAST", String(lastTurnIndex(pages.length)));
  return `${headHtml(book, "")}<body${viewerBodyAttrs(draft)}>
${whoHtml(draft)}
<div class="stage"><div class="book closed" id="book">${leavesHtml(rendered)}</div></div>
<div class="ctrl desk"><button class="arrow" id="prev" aria-label="Previous">←</button><span class="count" id="count"></span><button class="arrow" id="next" aria-label="Next">→</button></div>
<div class="reader">${reader}</div>
<div class="ctrl mob"></div>
<script>${script}</script><script>${PREMIUM_JS}</script><script src="/assets/qr.js"></script><script src="/assets/viewer-chrome.js"></script></body></html>`;
}
