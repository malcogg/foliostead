#!/usr/bin/env python3
"""Click-test every screen: loads each page, clicks every nav item, tab, button, link, toggle,
chip and pickable option, and reports DEAD clicks (no navigation, no new tab/download, no DOM
change, no toast) plus console errors and broken links.

usage: python3 qa_clicks.py [base_url] [out.json]     (default http://localhost:4195/)
"""
import sys, json, re, pathlib
from multiprocessing import Pool
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4195/").rstrip("/") + "/"
OUT = sys.argv[2] if len(sys.argv) > 2 else str(pathlib.Path(__file__).resolve().parent.parent / "docs" / "qa-report.json")
ROOT = pathlib.Path(__file__).resolve().parent.parent
SEL = 'a[href], button, [role=tab], .tg, .chip, [data-pick] > *, tr.opt, .edth, .edph, .nd'

COLLECT = """(sel) => {
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]'); };
  const all = [...document.querySelectorAll(sel)];
  // de-duplicate nested matches (e.g. a .chip that is also a button): keep the outermost
  const uniq = all.filter(e => !all.some(o => o !== e && o.contains(e) && o.matches(sel) && !o.matches('[data-pick]')));
  return uniq.map((e, i) => ({ i, vis: vis(e), tag: e.tagName.toLowerCase(),
    text: (e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || '').trim().replace(/\\s+/g, ' ').slice(0, 48),
    href: e.getAttribute('href') || '' }));
}"""
ARM = """() => { window.__m = 0; if (window.__mo) window.__mo.disconnect();
  window.__mo = new MutationObserver(l => { window.__m += l.length; });
  window.__mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); }"""
CLICK_INFO = """([sel, i]) => {
  const all = [...document.querySelectorAll(sel)];
  const uniq = all.filter(e => !all.some(o => o !== e && o.contains(e) && o.matches(sel) && !o.matches('[data-pick]')));
  const e = uniq[i]; if (!e) return null; e.setAttribute('data-qa', '1'); return true; }"""

def pages():
    ps = ["index.html", "mindmap.html", "HANDOFF.html"] + ["screens/" + p.name for p in sorted((ROOT / "screens").glob("*.html"))]
    return ps

def run_page(path):
    res = {"page": path, "clicks": 0, "dead": [], "errors": [], "broken": [], "skipped_hidden": 0, "noisy": False}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = b.new_context(viewport=dict(width=1440, height=900), accept_downloads=True)
        pg = ctx.new_page()
        state = {"popup": 0, "dl": 0}
        ctx.on("page", lambda np: (state.__setitem__("popup", state["popup"] + 1), np.close()))
        pg.on("download", lambda d: state.__setitem__("dl", state["dl"] + 1))
        pg.on("console", lambda m: m.type == "error" and res["errors"].append(m.text[:200]))
        pg.on("pageerror", lambda e: res["errors"].append("pageerror: " + str(e)[:200]))
        def on_resp(r):
            try:
                if r.status >= 400 and r.request.resource_type in ("document", "script", "stylesheet", "image"):
                    res["broken"].append(f"{r.status} {r.url.replace(BASE, '')}")
            except Exception: pass
        pg.on("response", on_resp)
        url = BASE + path
        def load():
            pg.goto(url, wait_until="load"); pg.wait_for_timeout(500)
            pg.evaluate("() => { try { localStorage.clear(); } catch(e){} }")
        load()
        pg.evaluate(ARM); pg.wait_for_timeout(400)
        if pg.evaluate("() => window.__m") > 0: res["noisy"] = True
        items = pg.evaluate(COLLECT, SEL)
        for it in items:
            i = it["i"]
            if pg.url != url:
                load()
            cur = pg.evaluate(COLLECT, SEL)
            if i >= len(cur) or not cur[i]["vis"]:
                load(); cur = pg.evaluate(COLLECT, SEL)
                if i >= len(cur) or not cur[i]["vis"]:
                    res["skipped_hidden"] += 1; continue
            desc = cur[i]
            pg.evaluate("() => document.querySelectorAll('[data-qa]').forEach(e => e.removeAttribute('data-qa'))")
            pg.evaluate(CLICK_INFO, [SEL, i])
            pg.evaluate(ARM)
            before = dict(state); u0 = pg.url
            loc = pg.locator("[data-qa='1']").first
            try:
                loc.click(timeout=1500)
            except Exception:
                try: pg.evaluate("() => { const e = document.querySelector('[data-qa]'); e && e.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, view: window})); }")
                except Exception: pass
            pg.wait_for_timeout(350)
            res["clicks"] += 1
            try:
                nav = pg.url != u0
                m = 0 if nav else pg.evaluate("() => (window.__m || 0)")
                toast = False if nav else pg.evaluate("() => !!document.querySelector('#fs-toast.show')")
            except Exception:
                nav, m, toast = True, 0, False
            if not (nav or m > 0 or toast or state["popup"] > before["popup"] or state["dl"] > before["dl"]):
                res["dead"].append(f'{desc["tag"]} "{desc["text"]}" {desc["href"]}'.strip())
        b.close()
    return res

if __name__ == "__main__":
    ps = pages()
    with Pool(6) as pool:
        out = pool.map(run_page, ps)
    tot = sum(r["clicks"] for r in out); dead = sum(len(r["dead"]) for r in out)
    errs = sum(len(r["errors"]) for r in out); brk = sum(len(set(r["broken"])) for r in out)
    summary = {"base": BASE, "pages": len(out), "clicks": tot, "dead": dead, "console_errors": errs, "broken": brk, "results": out}
    pathlib.Path(OUT).write_text(json.dumps(summary, indent=1))
    print(f"pages {len(out)} · clicks {tot} · DEAD {dead} · console errors {errs} · broken refs {brk}")
    for r in out:
        if r["dead"] or r["errors"] or r["broken"]:
            print(f'-- {r["page"]}: dead {len(r["dead"])} errors {len(r["errors"])} broken {len(set(r["broken"]))} {"(noisy)" if r["noisy"] else ""}')
            for x in r["dead"][:40]: print("   DEAD", x)
            for x in r["errors"][:5]: print("   ERR ", x)
            for x in sorted(set(r["broken"]))[:5]: print("   404 ", x)
