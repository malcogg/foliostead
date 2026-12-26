/** Shared portrait page, flipbook, and fold CSS for self-serve live books. */
export const PAGE_CSS = `
:root{--ink:#16191C;--accent:#2F5D50;--paper:#F7F6F2;--page-w:816px;--page-h:1056px}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,-apple-system,"Segoe UI",sans-serif;background:#ECEBE7;color:var(--ink);min-height:100vh;overflow-x:hidden}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 28px}
.stage{display:flex;justify-content:center;align-items:center;padding:8px 20px 0;perspective:2600px}
.book{position:relative;width:min(1100px,92vw);aspect-ratio:17/11;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.1,.2,1)}
.book.closed{transform:translateX(-25%)}
.book.shut{transform:translateX(25%)}
.leaf{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:left center;transform-style:preserve-3d;transition:transform 1.05s cubic-bezier(.45,.02,.2,1)}
.leaf.flipped{transform:rotateY(-180deg)}
.face{position:absolute;inset:0;backface-visibility:hidden;overflow:hidden;background:#FAF8F3;box-shadow:0 20px 50px -20px rgba(0,0,0,.35)}
.face.front{border-radius:0 12px 12px 0}
.face.back{transform:rotateY(180deg);border-radius:12px 0 0 12px}
.pg-fit{width:816px;height:1056px;transform-origin:top left}
.ctrl{display:flex;gap:10px;justify-content:center;align-items:center;padding:22px;flex-wrap:wrap}
.ctrl button,.ctrl a{height:44px;border-radius:999px;border:1px solid #d4d3ce;background:#fff;padding:0 18px;font:600 14px Inter,sans-serif;color:var(--ink);text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
.ctrl .arrow{width:44px;padding:0;justify-content:center}
.count{font:500 13px Inter,sans-serif;color:#3D4454;min-width:60px;text-align:center}
.reader{display:none}
@media (max-width:768px){.stage,.ctrl.desk{display:none}.reader{display:flex;flex-direction:column;align-items:center;gap:16px;padding:12px 16px 108px;overflow-x:hidden}.reader .fit{width:100%;max-width:390px;aspect-ratio:816/1056;overflow:hidden;border-radius:12px;box-shadow:0 10px 30px -14px rgba(0,0,0,.4);background:#fff}.reader .pg{margin:0;width:816px;height:1056px}.reader .pg .hd,.reader .pg .ft{left:40px;right:40px}.ctrl.mob{position:fixed;left:0;right:0;bottom:0;background:rgba(236,235,231,.92);backdrop-filter:blur(10px);padding:12px;z-index:15}}
@media (min-width:769px){.ctrl.mob{display:none}}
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
@media (max-width:768px){.fold-stage,.ctrl.fold-desk{display:none}}
.format-stage{display:flex;justify-content:center;align-items:center;min-height:calc(100vh - 140px);padding:16px;overflow:hidden}
.format-fit{position:relative;overflow:hidden}
.format-sheet{transform-origin:top left}
.format-mob{width:100%;max-width:390px;margin:0 auto}
.format-ctrl{display:flex}
@media (max-width:640px){.format-desk{display:none!important}.format-mob{display:block!important}}
`;
