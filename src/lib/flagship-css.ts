/** Flagship magazine page CSS, ported from scripts/render_agent_brochure.py. */
export const FLAGSHIP_FONT_CSS = `
@font-face{font-family:Fraunces;src:url("/brochure-demo/assets/fonts/Fraunces.ttf");font-weight:100 900;font-display:swap}
@font-face{font-family:"DM Sans";src:url("/brochure-demo/assets/fonts/DMSans.ttf");font-weight:100 900;font-display:swap}
`;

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
.bp .d,.pg .d,.pg-heading{font-family:var(--bd,Fraunces,Georgia,serif);font-weight:400;letter-spacing:-.01em}
.bp .hd,.pg .hd,.pg-head{position:absolute;left:56px;right:56px;top:34px;display:flex;justify-content:space-between;font:600 10px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:var(--bmuted,#5E6B66);padding-bottom:12px;border-bottom:1px solid var(--brule,#DCD8CC)}
.bp .ft,.pg .ft,.pg-foot{position:absolute;left:56px;right:56px;bottom:30px;display:flex;align-items:center;gap:10px;font:500 10px/1.3 var(--bt,"DM Sans",system-ui,sans-serif);color:var(--bmuted,#5E6B66);padding-top:10px;border-top:1px solid var(--brule,#DCD8CC)}
.bp .ft b,.pg .ft b,.pg-foot b{color:var(--bink,#101B3A);font-weight:600}
.bp .ft .pn,.pg .ft .pn{margin-left:auto;white-space:nowrap}
.bp .ft .mid,.pg .ft .mid{flex:1;text-align:center;padding:0 8px}
.pg[data-phone=true] .hd,.pg[data-phone=true] .ft{left:40px;right:40px}
.pg[data-phone=true]{font-size:13.5px}
.bp .dark,.pg.dark,.pg.dark[data-design]{background:var(--bpanel,#101B3A);color:#F5F3EE}
.bp .dark .hd,.pg.dark .hd,.bp .dark .ft,.pg.dark .ft,.pg.dark .pg-head,.pg.dark .pg-foot{color:rgba(245,243,238,.62);border-color:rgba(245,243,238,.18)}
.bp .dark .ft b,.pg.dark .ft b,.pg.dark .pg-foot b{color:#fff}
.bp .fact,.pg .fact,.pg-stat{border-top:1px solid var(--bink,#101B3A);padding-top:10px}
.bp .fact .v,.pg .fact .v,.pg-stat-value{font-family:var(--bd,Fraunces,Georgia,serif);font-size:28px;line-height:1.05}
.bp .fact .l,.pg .fact .l,.pg-stat-label{font:600 10px/1.3 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--bmuted,#5E6B66);margin-top:6px}
.bp ul.ls,.pg ul.ls{list-style:none;margin:0;padding:0}
.bp ul.ls li,.pg ul.ls li{display:flex;gap:9px;padding:7px 0;border-bottom:1px solid var(--brule,#DCD8CC);font-size:13px;line-height:1.35}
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
.pg[data-design=minimal]{--bpaper:#FFFFFF;--bink:#101B3A;--bmuted:#3F4654;--brule:rgba(16,27,58,.10);--bd:Inter,-apple-system,sans-serif;--bt:Inter,-apple-system,sans-serif}
.pg[data-design=heritage]{--bpaper:#F3EDE3;--bink:#101B3A;--bmuted:#3E4A45;--brule:rgba(16,27,58,.22);--bd:Georgia,"Times New Roman",serif;--bt:Georgia,"Times New Roman",serif}
.pg[data-design=coastal]{--bpaper:#F4F7F6;--bink:#101B3A;--bmuted:#2F5D50;--brule:rgba(47,93,80,.22);--bd:Inter,-apple-system,sans-serif;--bt:Inter,-apple-system,sans-serif}
.pg[data-design=minimal] .ph,.pg[data-design=heritage] .ph{border-radius:0}
.pg[data-design=coastal] .ph{border-radius:10px}
`;
