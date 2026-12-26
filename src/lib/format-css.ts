/** Print-sheet CSS shared by the editor stage and live /b/ format books. */
export const FORMAT_CSS = `
.ps,.ps *{box-sizing:border-box}
.ps{width:100%;height:100%;position:relative;background:var(--bpaper,#FBFAF7);color:var(--bink,#101B3A);font-family:var(--bt,"DM Sans",system-ui,sans-serif);overflow:hidden}
.ps-grid{display:grid;width:100%;height:100%}
.ps-pn{position:relative;overflow:hidden;height:100%;display:flex;flex-direction:column}
.ps-dark{background:var(--bpanel,#101B3A);color:#F5F3EE}
.ps-eb{font:600 11px/1.1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.17em;text-transform:uppercase;color:var(--baccent,#B08D4C)}
.ps-d{font-family:var(--bd,Fraunces,Georgia,serif);font-weight:var(--bweight,400);letter-spacing:var(--btrack,-.015em)}
.ps-rule-gold{height:1px;background:var(--baccent,#B08D4C);width:44px}
.ps-p{font:400 13.5px/1.58 var(--bt,"DM Sans",system-ui,sans-serif);color:var(--bmuted,#5E6B66)}
.ps-dark .ps-p{color:rgba(245,243,238,.78)}
.ps-facts{display:grid;gap:14px}
.ps-fact{border-top:1px solid var(--bink,#101B3A);padding-top:8px}
.ps-dark .ps-fact{border-top-color:rgba(245,243,238,.28)}
.ps-fact .v{font-family:var(--bd,Fraunces,Georgia,serif);font-size:24px;line-height:1.05}
.ps-fact .l{font:600 9.5px/1.2 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--bmuted,#5E6B66);margin-top:4px}
.ps-list{list-style:none;margin:0;padding:0}
.ps-list li{display:flex;align-items:flex-start;gap:8px;padding:7px 0;border-bottom:1px solid var(--brule,#DCD8CC);font-size:12.5px;line-height:1.35;color:var(--bink,#101B3A)}
.ps-list li::before{content:"";flex:0 0 5px;height:5px;border-radius:50%;background:var(--baccent,#B08D4C);margin-top:6px}
.ps-kv{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid var(--brule,#DCD8CC);font-size:12.5px}
.ps-kv span:last-child{color:var(--bmuted,#5E6B66);text-align:right}
.ps-ph{position:relative;overflow:hidden;border-radius:5px;background:#d9d6ce}
.ps-ph img{width:100%;height:100%;object-fit:cover;display:block}
.ps-ph .cap{position:absolute;left:0;right:0;bottom:0;padding:18px 12px 8px;font:500 10.5px/1.2 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.04em;color:#fff;background:linear-gradient(transparent,rgba(16,27,58,.68))}
.ps-qr{background:#fff;border-radius:10px;padding:8px;display:inline-flex;flex-direction:column;align-items:center;box-shadow:0 4px 14px -6px rgba(16,27,58,.2);color:#444;font:600 8.5px/1.2 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.11em;text-transform:uppercase}
.ps-logo-navy{filter:invert(1) brightness(.16) sepia(.28) saturate(2.8) hue-rotate(195deg)}
.qtag{position:absolute;left:10px;top:10px;z-index:13;font:600 9.5px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.09em;text-transform:uppercase;color:#F5F3EE;background:rgba(16,27,58,.78);padding:4px 7px;border-radius:4px}
.mob-page{width:390px;max-width:100%;background:var(--bpaper,#FBFAF7);color:var(--bink,#101B3A);font-family:var(--bt,"DM Sans",system-ui,sans-serif);overflow-x:hidden}
.mob-top{padding:18px 18px 12px;display:flex;justify-content:space-between;align-items:center;font:600 9.5px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:var(--bmuted,#5E6B66);border-bottom:1px solid var(--brule,#DCD8CC)}
.mob-hero{position:relative;width:100%;height:268px;overflow:hidden;background:#101B3A}
.mob-hero img{width:100%;height:100%;object-fit:cover;object-position:50% 42%;display:block}
.mob-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(16,27,58,.08) 0%,rgba(16,27,58,.15) 45%,rgba(16,27,58,.86) 100%)}
.mob-hero-txt{position:absolute;left:18px;right:18px;bottom:18px;z-index:2;color:#F5F3EE}
.mob-hero-txt .eb{font:600 10px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.16em;text-transform:uppercase;color:var(--baccent,#B08D4C)}
.mob-hero-txt h1{font-family:var(--bd,Fraunces,Georgia,serif);font-weight:400;font-size:27px;line-height:1.05;margin:6px 0 0;letter-spacing:-.015em}
.mob-hero-txt .pr{font:600 15px/1 var(--bt,"DM Sans",system-ui,sans-serif);color:#F3D99B;margin-top:8px}
.mob-pills{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:14px 18px;background:#F3F0E8;border-bottom:1px solid var(--brule,#DCD8CC)}
.mob-pill{background:var(--bpaper,#FBFAF7);border:1px solid var(--brule,#DCD8CC);border-radius:8px;padding:8px 4px;text-align:center}
.mob-pill b{display:block;font-family:var(--bd,Fraunces,Georgia,serif);font-size:15px;font-weight:500;line-height:1.1}
.mob-pill span{display:block;font:600 8.5px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.1em;text-transform:uppercase;color:var(--bmuted,#5E6B66);margin-top:4px}
.mob-sec{padding:20px 18px}
.mob-sec .eb{font:600 10px/1 var(--bt,"DM Sans",system-ui,sans-serif);letter-spacing:.16em;text-transform:uppercase;color:var(--baccent,#B08D4C)}
.mob-sec h2{font-family:var(--bd,Fraunces,Georgia,serif);font-weight:400;font-size:24px;line-height:1.08;margin:8px 0 0}
.mob-sec p{font:400 13.5px/1.58 var(--bt,"DM Sans",system-ui,sans-serif);color:var(--bmuted,#5E6B66);margin:10px 0 0}
.mob-gal{display:flex;gap:10px;overflow-x:auto;padding:0 18px 4px;scrollbar-width:none}
.mob-gal figure{flex:0 0 210px;height:142px;border-radius:8px;overflow:hidden;position:relative;margin:0;background:#d9d6ce}
.mob-gal img{width:100%;height:100%;object-fit:cover;display:block}
.mob-gal figcaption{position:absolute;left:0;right:0;bottom:0;padding:16px 10px 7px;font:500 10px/1.2 var(--bt,"DM Sans",system-ui,sans-serif);color:#fff;background:linear-gradient(transparent,rgba(16,27,58,.72))}
.mob-card{margin:4px 18px 34px;border-radius:14px;background:#101B3A;color:#F5F3EE;padding:18px}
.mob-card-top{display:flex;align-items:center;gap:12px}
.mob-card-top img{width:52px;height:52px;border-radius:50%;object-fit:cover;flex:none;border:1.5px solid rgba(176,141,76,.6)}
.mob-cta{margin-top:14px;width:100%;height:38px;border-radius:999px;background:#B08D4C;color:#101B3A;font:600 12.5px/1 var(--bt,"DM Sans",system-ui,sans-serif);display:flex;align-items:center;justify-content:center}
`;
