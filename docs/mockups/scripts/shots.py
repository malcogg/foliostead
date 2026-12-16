#!/usr/bin/env python3
"""Screenshots of every mockup screen (server must be on :4195)."""
import sys
from playwright.sync_api import sync_playwright
from common import SCREENS, ROOT
OUT = ROOT / "shots"; OUT.mkdir(exist_ok=True)
B = "http://localhost:4195/"
mobile_all = "--mobile" in sys.argv
only = [a for a in sys.argv[1:] if not a.startswith("--")]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    D = b.new_page(viewport=dict(width=1440, height=900))
    M = b.new_page(viewport=dict(width=390, height=844), device_scale_factor=2)
    def snap(pg, url, path, full=True):
        pg.goto(url, wait_until="networkidle"); pg.wait_for_timeout(1400)
        pg.screenshot(path=str(path), full_page=full)
    if not only or "index" in only:
        snap(D, B + "index.html", OUT / "index-desktop.png", False)
    for s in SCREENS:
        stem = s[1][:-5]
        if only and s[0] not in only: continue
        snap(D, B + "screens/" + s[1], OUT / f"{stem}-desktop.png")
        if s[5] or mobile_all: snap(M, B + "screens/" + s[1], OUT / f"{stem}-mobile.png")
        print("shot", stem)
    b.close()
