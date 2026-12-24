import type { BrochureDraft } from "./brochure-draft";
import { allowedPhotoSrc, type EditorPage, type EditorPhoto, type SlotColor, type TextSlot } from "./editor-pages";
import type { LiveBook } from "./live-book";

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
  const photos = page.photos.map(photoHtml).filter(Boolean).join("");
  const stats = page.stats
    .map(
      (stat) =>
        `<div class="pg-stat">${slotHtml(stat.value, draft, "b", "pg-stat-value")}${slotHtml(stat.label, draft, "span", "pg-stat-label")}</div>`,
    )
    .join("");
  const body = page.body.map((slot) => slotHtml(slot, draft, "p", "pg-body")).join("");
  return `<article class="pg" data-layout="${page.layout}">
    <header class="pg-head">${slotHtml(page.headerLeft, draft, "span", "")}${slotHtml(page.headerMid, draft, "span", "")}${slotHtml(page.headerRight, draft, "span", "")}</header>
    <div class="pg-copy">${slotHtml(page.kicker, draft, "div", "pg-kicker")}${slotHtml(page.heading, draft, "h2", "pg-heading")}${body}</div>
    ${page.layout === "text" ? "" : `<div class="pg-photos">${photos}</div>`}
    <div class="pg-stats">${stats}</div>
    <footer class="pg-foot"><b>${escapeHtml(page.headerLeft.text.split(" ")[0] || "Brochure")}</b><span>${escapeHtml(page.headerRight.text)}</span><span>${String(pageNumber).padStart(2, "0")} / ${String(pageCount).padStart(2, "0")}</span></footer>
  </article>`;
}

function whoHtml(draft: BrochureDraft) {
  const name = draft.brand.contactName || draft.brand.companyName || "Brochure";
  const addr = [draft.streetAddress, draft.price].filter(Boolean).join(" · ");
  const mark = escapeHtml((name.trim()[0] || "B").toUpperCase());
  return `<div class="top"><div class="who" id="who"><button type="button" class="who-btn who-mark" aria-expanded="false" aria-controls="whoCard" aria-label="${escapeHtml(name)}">${mark}</button><div class="who-card" id="whoCard" hidden><div class="who-copy"><b>${escapeHtml(name)}</b><span class="who-addr">${escapeHtml(addr)}</span></div></div></div></div>`;
}

function faceHtml(page: string | null, side: "front" | "back") {
  if (!page) return `<div class="face ${side}" style="visibility:hidden"></div>`;
  return `<div class="face ${side}"><div class="pg-fit">${page}</div></div>`;
}

function leavesHtml(pages: string[]) {
  return pages
    .map(
      (page, index) =>
        `<div class="leaf${index === 0 ? "" : ""}" style="z-index:${pages.length - index};left:0;width:100%">${faceHtml(page, "front")}</div>`,
    )
    .join("");
}

const PAGE_CSS = `
:root{--ink:#16191C;--accent:#2F5D50;--paper:#F7F6F2}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,-apple-system,"Segoe UI",sans-serif;background:#ECEBE7;color:var(--ink);min-height:100vh}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 28px}
.stage{display:flex;justify-content:center;align-items:center;padding:8px 20px 0;perspective:2600px}
.book{position:relative;width:min(1056px,92vw);aspect-ratio:1056/816}
.leaf{position:absolute;inset:0;transition:opacity .35s ease}
.leaf.flipped{opacity:0;pointer-events:none}
.face{position:absolute;inset:0;overflow:hidden;background:#FAF8F3;box-shadow:0 20px 50px -20px rgba(0,0,0,.35);border-radius:12px}
.pg-fit{width:100%;height:100%;overflow:hidden}
.pg{width:100%;height:100%;display:grid;grid-template-columns:390fr 666fr;grid-template-rows:56px 1fr 112px 50px;gap:0 40px;padding:0 48px;background:#FAF8F3;color:#101B3A}
.pg[data-layout=text]{grid-template-columns:1fr}
.pg-head,.pg-foot{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;font-size:10px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#6b7180}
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
.pg-stat-label{font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#6b7180}
.ctrl{display:flex;gap:10px;justify-content:center;align-items:center;padding:22px;flex-wrap:wrap}
.ctrl button,.ctrl a{height:44px;border-radius:999px;border:1px solid #d4d3ce;background:#fff;padding:0 18px;font:600 14px Inter,sans-serif;color:var(--ink);text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
.ctrl .arrow{width:44px;padding:0;justify-content:center}
.count{font:500 13px Inter,sans-serif;color:#6b6f75;min-width:60px;text-align:center}
.reader{display:none}
@media (max-width:760px){.stage,.ctrl.desk{display:none}.reader{display:flex;flex-direction:column;gap:14px;padding:6px 14px 100px}.reader .pg{width:100%;height:auto;aspect-ratio:1056/816;margin:0;border-radius:12px;box-shadow:0 10px 30px -14px rgba(0,0,0,.4)}.ctrl.mob{position:fixed;left:0;right:0;bottom:0;background:rgba(236,235,231,.92);backdrop-filter:blur(10px);padding:12px;z-index:15}}
@media (min-width:761px){.ctrl.mob{display:none}}
`;

/** Public flipbook HTML for a live self-serve book. Every stored string is escaped. */
export function liveBookHtml(book: LiveBook) {
  const { draft, pages } = book;
  const rendered = pages.map((page, index) => pageHtml(page, draft, index + 1, pages.length));
  const title = escapeHtml(draft.streetAddress || "Brochure");
  const accent = escapeHtml(draft.brand.colors.accent);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>:root{--accent:${accent}}${PAGE_CSS}</style><link rel="stylesheet" href="/assets/viewer-chrome.css"></head><body>
${whoHtml(draft)}
<div class="stage"><div class="book" id="book">${leavesHtml(rendered)}</div></div>
<div class="ctrl desk"><button class="arrow" id="prev" aria-label="Previous">←</button><span class="count" id="count"></span><button class="arrow" id="next" aria-label="Next">→</button></div>
<div class="reader">${rendered.join("")}</div>
<div class="ctrl mob"></div>
<script>
const book=document.getElementById('book');
const leaves=[...book.querySelectorAll('.leaf')];
const pages=${pages.length};
let at=0;const count=document.getElementById('count');
function draw(){leaves.forEach((l,i)=>{l.classList.toggle('flipped',i!==at);l.style.zIndex=i===at?String(pages+1):String(pages-i)});
 count.textContent=at===0?'Cover':(at+1)+' / '+pages;}
document.getElementById('next').onclick=()=>{if(at<leaves.length-1){at++;draw()}};
document.getElementById('prev').onclick=()=>{if(at>0){at--;draw()}};
addEventListener('keydown',e=>{if(e.key==='ArrowRight')document.getElementById('next').click();if(e.key==='ArrowLeft')document.getElementById('prev').click()});
draw();
</script><script src="/assets/qr.js"></script><script src="/assets/viewer-chrome.js"></script></body></html>`;
}
