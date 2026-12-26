import { STYLE_PACKS, packCssVars, stylePack } from "./style-packs";

/** Flagship magazine page CSS, ported from scripts/render_agent_brochure.py. */
export const FLAGSHIP_FONT_CSS = `
@font-face{font-family:Fraunces;src:url("/brochure-demo/assets/fonts/Fraunces.ttf");font-weight:100 900;font-display:swap}
@font-face{font-family:"DM Sans";src:url("/brochure-demo/assets/fonts/DMSans.ttf");font-weight:100 900;font-display:swap}
@font-face{font-family:"Playfair Display";src:url("/brochure-demo/assets/fonts/PlayfairDisplay.ttf");font-weight:100 900;font-display:swap}
@font-face{font-family:Syne;src:url("/brochure-demo/assets/fonts/Syne.ttf");font-weight:100 900;font-display:swap}
@font-face{font-family:"Cormorant Garamond";src:url("/brochure-demo/assets/fonts/CormorantGaramond.ttf");font-weight:100 900;font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/brochure-demo/assets/fonts/IBMPlexMono.ttf");font-weight:400;font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/brochure-demo/assets/fonts/IBMPlexMono-Medium.ttf");font-weight:500;font-display:swap}
@font-face{font-family:Inter;src:url("/brochure-demo/assets/fonts/Inter.ttf");font-weight:100 900;font-display:swap}
`;

function packRule(id: (typeof STYLE_PACKS)[number]["id"]) {
  const vars = packCssVars(stylePack(id));
  const body = Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(";");
  return `.pg[data-pack=${id}],.bp[data-pack=${id}]{${body}}`;
}

const PACK_CSS = STYLE_PACKS.map((item) => packRule(item.id)).join("\n");

export const FLAGSHIP_PAGE_CSS = `
${FLAGSHIP_FONT_CSS}
.bp,.pg{position:relative;display:block;width:816px;height:1056px;overflow:hidden;padding:0;background:var(--bpaper,#FBFAF7);color:var(--bink,#101B3A);font-family:var(--bt,"DM Sans",system-ui,sans-serif);font-size:13px;line-height:1.5}
.bp .abs,.pg .abs{position:absolute}
.bp img,.pg img{display:block;width:100%;height:100%;object-fit:cover}
.pg[data-photo-motion="1"] .ph img,.bp[data-photo-motion="1"] .ph img{animation:folio-ken 18s ease-in-out infinite alternate}
@keyframes folio-ken{from{transform:scale(1)}to{transform:scale(1.04)}}
.bp .ph,.pg .ph{position:absolute;overflow:hidden;border-radius:6px;background:#d9d6ce}
.bp .ph figcaption,.pg .ph figcaption,.bp .cap,.pg .cap{position:absolute;left:0;right:0;bottom:0;padding:18px 12px 8px;font-size:10.5px;letter-spacing:.04em;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.55))}
.bp .eb,.pg .eb,.pg-kicker{font:600 11px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.17em;text-transform:uppercase;color:var(--baccent,#B08D4C)}
.bp .d,.pg .d,.pg-heading{font-family:var(--bd,Fraunces,Georgia,serif);font-weight:var(--bweight,400);letter-spacing:var(--btrack,-.01em)}
.bp .hd,.pg .hd,.pg-head{position:absolute;left:var(--bpadx,56px);right:var(--bpadx,56px);top:var(--bpady,34px);display:flex;justify-content:space-between;font:600 10px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:var(--bmuted,#5E6B66);padding-bottom:12px;border-bottom:var(--brulew,1px) solid var(--brule,#DCD8CC)}
.bp .ft,.pg .ft,.pg-foot{position:absolute;left:var(--bpadx,56px);right:var(--bpadx,56px);bottom:30px;display:flex;align-items:center;gap:10px;font:500 10px/1.3 var(--bt,"DM Sans",system-ui,sans-serif);color:var(--bmuted,#5E6B66);padding-top:10px;border-top:var(--brulew,1px) solid var(--brule,#DCD8CC)}
.bp .ft b,.pg .ft b,.pg-foot b{color:var(--bink,#101B3A);font-weight:600}
.bp .ft .pn,.pg .ft .pn{margin-left:auto;white-space:nowrap}
.bp .ft .mid,.pg .ft .mid{flex:1;text-align:center;padding:0 8px}
.pg[data-phone=true] .hd,.pg[data-phone=true] .ft{left:40px;right:40px}
.pg[data-phone=true]{font-size:13.5px}
.bp .dark,.pg.dark,.pg.dark[data-design]{background:var(--bpanel,#101B3A);color:#F5F3EE}
.bp .dark .hd,.pg.dark .hd,.bp .dark .ft,.pg.dark .ft,.pg.dark .pg-head,.pg.dark .pg-foot{color:rgba(245,243,238,.62);border-color:rgba(245,243,238,.18)}
.bp .dark .ft b,.pg.dark .ft b,.pg.dark .pg-foot b{color:#fff}
.bp .fact,.pg .fact,.pg-stat{border-top:var(--brulew,1px) solid var(--bink,#101B3A);padding-top:10px}
.bp .fact .v,.pg .fact .v,.pg-stat-value{font-family:var(--bn,var(--bd,Fraunces,Georgia,serif));font-size:28px;line-height:1.05}
.bp .fact .l,.pg .fact .l,.pg-stat-label{font:600 10px/1.3 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--bmuted,#5E6B66);margin-top:6px}
.bp ul.ls,.pg ul.ls{list-style:none;margin:0;padding:0}
.bp ul.ls li,.pg ul.ls li{display:flex;gap:9px;padding:7px 0;border-bottom:var(--brulew,1px) solid var(--brule,#DCD8CC);font-size:13px;line-height:1.35}
.bp ul.ls li:before,.pg ul.ls li:before{content:"";flex:0 0 5px;height:5px;margin-top:6px;border-radius:50%;background:var(--baccent,#B08D4C)}
.bp .pill,.pg .pill{display:inline-flex;align-items:center;height:36px;padding:0 20px;border-radius:999px;background:var(--baccent,#B08D4C);color:var(--bpanel,#101B3A);font:600 13px/1 var(--bt,"DM Sans",system-ui,sans-serif)}
.bp .tbl,.pg .tbl{display:grid;grid-template-columns:150px 1fr;font-size:13px}
.bp .tbl div,.pg .tbl div{padding:10px 0;border-bottom:1px solid rgba(245,243,238,.18)}
.bp .tbl .k,.pg .tbl .k{color:rgba(245,243,238,.62);font-weight:500}
.spread-clip{position:absolute;inset:0;overflow:hidden;background:#0a0c0e}
.spread-pane{position:absolute;top:0;left:0;height:100%;width:200%}
.spread-pg.is-right .spread-pane{left:-100%}
.spread-pane img{width:100%;height:100%;object-fit:cover;display:block}
.pg-copy,.pg-photos,.pg-stats{position:relative}
${PACK_CSS}
.pg[data-design=minimal]{--bpaper:#FFFFFF;--bink:#101B3A;--bmuted:#3F4654;--brule:rgba(16,27,58,.10);--bd:Inter,-apple-system,sans-serif;--bt:Inter,-apple-system,sans-serif}
.pg[data-design=heritage]:not([data-pack]){--bpaper:#F3EDE3;--bink:#101B3A;--bmuted:#3E4A45;--brule:rgba(16,27,58,.22);--bd:Georgia,"Times New Roman",serif;--bt:Georgia,"Times New Roman",serif}
.pg[data-design=coastal]{--bpaper:#F4F7F6;--bink:#101B3A;--bmuted:#2F5D50;--brule:rgba(47,93,80,.22);--bd:Inter,-apple-system,sans-serif;--bt:Inter,-apple-system,sans-serif}
.pg[data-design=minimal] .ph,.pg[data-design=heritage]:not([data-pack]) .ph,.pg[data-pack=forma] .ph,.pg[data-pack=gallery] .ph,.pg[data-pack=heritage] .ph{border-radius:0}
.pg[data-design=coastal] .ph{border-radius:10px}
.vellum-stage{position:absolute;inset:0;overflow:hidden;perspective:1600px;background:#101A24}
.vellum-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.04) saturate(.95)}
.vellum-photo-caption{position:absolute;bottom:28px;left:34px;right:34px;display:flex;justify-content:space-between;font-family:var(--bm,"IBM Plex Mono",monospace);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.9);text-shadow:0 2px 10px rgba(0,0,0,.65);z-index:4}
.vellum-sheet{position:absolute;inset:0;background:var(--vellum-bg,rgba(251,250,247,.80));backdrop-filter:blur(7px) saturate(.82);-webkit-backdrop-filter:blur(7px) saturate(.82);transform-origin:left center;transform:rotateY(0deg);transition:transform .72s cubic-bezier(.22,1,.36,1),opacity .55s ease,box-shadow .55s ease;z-index:10;display:flex;flex-direction:column;padding:52px 54px;border-left:1px solid rgba(255,255,255,.55);box-shadow:inset 18px 0 28px rgba(0,0,0,.08)}
.vellum-sheet.peeled{transform:rotateY(-58deg) translateX(-18px);opacity:.28;box-shadow:28px 18px 46px rgba(0,0,0,.36)}
.vellum-toggle-btn{position:absolute;top:26px;right:28px;z-index:25;appearance:none;border:1px solid rgba(255,255,255,.28);background:rgba(16,18,22,.82);color:#FAF8F2;font-family:var(--bm,"IBM Plex Mono",monospace);font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:9px 15px;border-radius:999px;cursor:pointer}
.vellum-head,.vellum-foot{display:flex;justify-content:space-between;align-items:center;font-family:var(--bm,"IBM Plex Mono",monospace);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--bink,#101B3A)}
.vellum-head{border-bottom:var(--brulew,1px) solid var(--vellum-stroke);padding-bottom:14px;margin-bottom:18px}
.vellum-foot{border-top:var(--brulew,1px) solid var(--vellum-stroke);padding-top:12px;margin-top:12px}
.vellum-map{flex:1;min-height:0}
.vellum-map svg{width:100%;height:100%;display:block}
.sheet .vellum-toggle-btn,.vellum-stage[data-print="1"] .vellum-toggle-btn{display:none}
`;
