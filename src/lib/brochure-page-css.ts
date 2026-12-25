/** Shared portrait page, flipbook, and fold CSS for self-serve live books. */
export const PAGE_CSS = `
:root{--ink:#16191C;--accent:#2F5D50;--paper:#F7F6F2;--page-w:816px;--page-h:1056px}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,-apple-system,"Segoe UI",sans-serif;background:#ECEBE7;color:var(--ink);min-height:100vh;overflow-x:hidden}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 28px}
.stage{display:flex;justify-content:center;align-items:center;padding:8px 20px 0;perspective:2600px}
.book{position:relative;width:min(1100px,92vw);aspect-ratio:1632/1056;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.1,.2,1)}
.book.closed{transform:translateX(-25%)}
.book.shut{transform:translateX(25%)}
.book::after{content:"";position:absolute;top:0;bottom:0;left:50%;width:22px;margin-left:-11px;pointer-events:none;z-index:30;background:linear-gradient(90deg,rgba(22,16,12,.2),rgba(22,16,12,0) 42%,rgba(22,16,12,0) 58%,rgba(22,16,12,.2))}
.book.closed::after,.book.shut::after{opacity:0}
.leaf{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:left center;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.1,.2,1)}
.leaf.flipped{transform:rotateY(-180deg)}
.face{position:absolute;inset:0;backface-visibility:hidden;overflow:hidden;background:#FAF8F3;box-shadow:0 20px 50px -20px rgba(0,0,0,.35)}
.face.front{border-radius:0 12px 12px 0}
.face.back{transform:rotateY(180deg);border-radius:12px 0 0 12px}
.pg-fit{width:816px;height:1056px;transform-origin:top left}
.pg{position:relative;width:816px;height:1056px;display:grid;grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto auto;gap:0;padding:28px 44px 20px;background:#FAF8F3;color:#101B3A;overflow:hidden}
.pg[data-layout=editorial],.pg[data-layout=split]{grid-template-rows:auto minmax(0,.9fr) minmax(0,1.1fr) auto auto}
.pg[data-design=minimal]{background:#fff;padding:32px 52px 22px}
.pg[data-design=minimal] .pg-heading,.pg[data-design=minimal] .pg-foot b,.pg[data-design=minimal] .pg-stat-value{font-family:Inter,-apple-system,"Segoe UI",sans-serif}
.pg[data-design=minimal] .pg-head,.pg[data-design=minimal] .pg-foot{border-color:rgba(16,27,58,.10)}
.pg[data-design=minimal] .pg-photos figure{border-radius:2px}
.pg[data-design=heritage]{background:#F3EDE3;padding:24px 40px 18px}
.pg[data-design=heritage] .pg-body,.pg[data-design=heritage] .pg-heading,.pg[data-design=heritage] .pg-foot b{font-family:Georgia,serif}
.pg[data-design=heritage] .pg-head,.pg[data-design=heritage] .pg-foot{border-width:2px;border-color:rgba(16,27,58,.22)}
.pg[data-design=heritage] .pg-photos figure{border-radius:0}
.pg[data-design=coastal]{background:#F4F7F6;padding:28px 44px 20px}
.pg[data-design=coastal] .pg-heading,.pg[data-design=coastal] .pg-foot b,.pg[data-design=coastal] .pg-stat-value{font-family:Inter,-apple-system,"Segoe UI",sans-serif}
.pg[data-design=coastal] .pg-head,.pg[data-design=coastal] .pg-foot{border-color:rgba(47,93,80,.22)}
.pg[data-design=coastal] .pg-photos figure{border-radius:10px}
.pg[data-layout=cover] .pg-heading,.pg[data-layout=hero] .pg-heading,.pg[data-layout=back] .pg-heading{font-size:48px}
.pg[data-layout=gallery] .pg-photos,.pg[data-layout=plan] .pg-photos{grid-column:1}
.pg[data-layout=gallery] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:minmax(120px,1fr) minmax(120px,1fr)}
.pg[data-layout=gallery][data-photos="1"] .pg-photos{grid-template-columns:1fr;grid-template-rows:minmax(120px,1fr)}
.pg[data-layout=gallery][data-photos="2"] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:minmax(120px,1fr)}
.pg[data-layout=gallery][data-photos="3"] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:minmax(120px,1fr) minmax(120px,1fr)}
.pg[data-layout=gallery][data-photos="3"] .pg-photos figure:first-child{grid-row:span 2}
.pg[data-layout=plan] .pg-photos{grid-template-rows:minmax(120px,1fr)}
.pg[data-layout=plan] .pg-photos img{object-fit:contain;background:#fff}
.pg[data-layout=back] .pg-copy{text-align:center;align-self:start}
.pg[data-layout=back] .pg-photos{grid-template-columns:repeat(auto-fit,minmax(120px,160px));grid-template-rows:minmax(120px,160px);justify-content:center;padding-top:12px}
.pg[data-layout=hero] .pg-copy,.pg[data-layout=cover] .pg-copy,.pg[data-layout=bleed] .pg-copy{margin-top:28px;align-self:start;border-radius:8px;background:rgba(250,248,243,.95);padding:24px;z-index:2}
.pg[data-layout=hero] .pg-photos,.pg[data-layout=cover] .pg-photos,.pg[data-layout=bleed] .pg-photos{position:absolute;inset:0;grid-template-rows:1fr;padding:0;z-index:1}
.pg[data-layout=hero] .pg-photos figure,.pg[data-layout=cover] .pg-photos figure,.pg[data-layout=bleed] .pg-photos figure{border-radius:0}
.pg[data-layout=hero] .pg-stats,.pg[data-layout=cover] .pg-stats,.pg[data-layout=bleed] .pg-stats{visibility:hidden}
.pg-head,.pg-foot{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:10px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#3D4454}
.pg-head{border-bottom:1px solid rgba(16,27,58,.14);padding-bottom:10px;min-height:36px}
.pg-foot{border-top:1px solid rgba(16,27,58,.14);letter-spacing:0;text-transform:none;font-size:11px;padding-top:10px;min-height:36px}
.pg-foot b{font-family:Georgia,serif;font-size:14px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pg-copy{position:relative;z-index:2;min-height:0;overflow:hidden;padding-top:18px}
.pg-kicker{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.pg-heading{margin:12px 0 16px;font-family:Georgia,serif;font-size:44px;font-weight:400;line-height:1.06;letter-spacing:-.01em}
.pg[data-layout=text] .pg-heading{font-size:52px}
.pg-body{margin:0 0 12px;font-size:14.5px;line-height:1.55;color:#2b3350}
.pg-photos{display:grid;grid-template-rows:minmax(120px,1fr);gap:12px;padding-top:12px;min-height:0}
.pg[data-layout=editorial] .pg-photos,.pg[data-layout=split] .pg-photos{grid-template-columns:1fr 1fr;grid-template-rows:minmax(120px,1fr)}
.pg[data-layout=editorial][data-photos="1"] .pg-photos,.pg[data-layout=split][data-photos="1"] .pg-photos{grid-template-columns:1fr}
.pg-photos figure{position:relative;margin:0;min-height:120px;overflow:hidden;border-radius:6px}
.pg-photos img{width:100%;height:100%;object-fit:cover;display:block}
.pg-photos figcaption{position:absolute;left:12px;bottom:10px;border-radius:5px;background:rgba(16,27,58,.72);padding:4px 8px;font-size:11px;font-weight:600;color:#fff}
.pg-stats{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:16px;align-items:end;padding:8px 0 10px;min-height:0}
.pg-stat{display:flex;flex-direction:column;gap:4px;border-top:2px solid currentColor;padding-top:10px}
.pg-stat-value{font-family:Georgia,serif;font-size:28px;font-weight:400;line-height:1}
.pg-stat-label{font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#3D4454}
.ctrl{display:flex;gap:10px;justify-content:center;align-items:center;padding:22px;flex-wrap:wrap}
.ctrl button,.ctrl a{height:44px;border-radius:999px;border:1px solid #d4d3ce;background:#fff;padding:0 18px;font:600 14px Inter,sans-serif;color:var(--ink);text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
.ctrl .arrow{width:44px;padding:0;justify-content:center}
.count{font:500 13px Inter,sans-serif;color:#3D4454;min-width:60px;text-align:center}
.reader{display:none}
@media (max-width:760px){.stage,.ctrl.desk{display:none}.reader{display:flex;flex-direction:column;gap:14px;padding:6px 14px 100px;overflow-x:hidden}.reader .fit{width:100%;aspect-ratio:816/1056;overflow:hidden;border-radius:12px;box-shadow:0 10px 30px -14px rgba(0,0,0,.4)}.reader .pg{margin:0}.ctrl.mob{position:fixed;left:0;right:0;bottom:0;background:rgba(236,235,231,.92);backdrop-filter:blur(10px);padding:12px;z-index:15}}
@media (min-width:761px){.ctrl.mob{display:none}}
.fold-stage{display:flex;justify-content:center;padding:12px 20px 0;perspective:2200px;overflow-x:hidden}
.fold{display:flex;transform-style:preserve-3d;align-items:stretch;justify-content:center}
.fold .panel{flex:1 1 0;position:relative;transform-style:preserve-3d;backface-visibility:hidden;transition:transform .85s cubic-bezier(.3,.1,.2,1);background:#FAF8F3;box-shadow:0 18px 40px -22px rgba(0,0,0,.4);overflow:hidden;aspect-ratio:816/1056}
.fold .panel:before{content:"";position:absolute;inset:0 auto 0 0;width:14px;pointer-events:none;background:linear-gradient(90deg,rgba(22,16,12,.18),rgba(22,16,12,0));z-index:3}
.fold .panel .pg-fit{width:816px;height:1056px;transform-origin:top left}
.fold:not(.open){width:min(420px,86vw);position:relative;aspect-ratio:816/1056;height:auto}
.fold:not(.open) .panel{position:absolute;inset:0;width:100%;height:100%;transform-origin:center center;transform:translateZ(-24px)}
.fold:not(.open) .panel:first-child,.fold:not(.open) .panel[data-cover=true]{transform:translateZ(120px);z-index:20}
.fold.trifold .panel:nth-child(1),.fold.gatefold .panel:nth-child(1),.fold.accordion .panel:nth-child(odd),.fold.double-gatefold .panel:nth-child(-n+2){transform-origin:right center}
.fold.trifold .panel:nth-child(3),.fold.gatefold .panel:nth-child(3),.fold.accordion .panel:nth-child(even),.fold.double-parallel .panel,.fold.double-gatefold .panel:nth-child(n+4){transform-origin:left center}
.fold:not(.open) .panel:nth-child(2){transform:rotateY(-10deg) translateZ(-8px);z-index:6}
.fold:not(.open) .panel:nth-child(3){transform:rotateY(10deg) translateZ(-16px);z-index:4}
.fold:not(.open) .panel:nth-child(4){transform:rotateY(-12deg) translateZ(-24px);z-index:2}
.fold:not(.open) .panel:nth-child(5){transform:rotateY(12deg) translateZ(-32px);z-index:1}
.fold:not(.open) .panel:first-child,.fold:not(.open) .panel[data-cover=true]{transform-origin:center center;transform:translateZ(120px);z-index:20}
.fold.open{width:min(1180px,94vw);height:auto;max-height:calc(100vh - 168px)}
.fold.open .panel{position:relative;transform:none;height:auto;max-height:calc(100vh - 168px)}
.fold.french.open{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr) minmax(0,1fr);width:min(720px,92vw,calc((100vh - 168px) * 1632 / 2112));max-height:calc(100vh - 168px);height:min(calc(100vh - 168px),calc(min(720px,92vw) * 2112 / 1632));aspect-ratio:auto}
.fold.french.open .panel{aspect-ratio:auto;width:auto;height:100%;min-height:0;max-height:none}
.fold.french .panel:nth-child(1){transform-origin:right center}
.fold.french .panel:nth-child(2){transform-origin:left center}
.fold.french .panel:nth-child(3){transform-origin:center top}
.fold.french .panel:nth-child(4){transform-origin:center top}
.fold.french:not(.open) .panel:nth-child(1){transform-origin:center center;transform:translateZ(120px);z-index:20}
.fold.french:not(.open) .panel:nth-child(2){transform:rotateY(-10deg) translateZ(-8px);z-index:6}
.fold.french:not(.open) .panel:nth-child(3){transform:rotateX(-10deg) translateZ(-16px);z-index:4}
.fold.french:not(.open) .panel:nth-child(4){transform:rotateX(-10deg) rotateY(-8deg) translateZ(-24px);z-index:2}
.fold[hidden]{display:none!important}
@media (max-width:760px){.fold-stage,.ctrl.fold-desk{display:none}}
`;
