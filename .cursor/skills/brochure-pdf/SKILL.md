---
name: brochure-pdf
description: How a Foliostead brochure PDF is made, including the 20-page cap, US Letter page size, and the screenshot pipeline. Use when generating, rendering, or changing a brochure PDF, page count, or print file.
---

# Brochure PDF

The PDF is the print of the magazine pages. It is not a screenshot of the viewer.

## Cap

A brochure is 1 to 20 pages on pay as you go. Free is capped at 10. Do not add a 21st page.

Finished books already in the project: A1A is 14 pages and Lake Shore is 15. Those are the public samples. 7R is an archived 8-page book and is not linked from the site. A new book can be any count inside the cap. Do not pad a short book to 20.

## How a page becomes a PDF

1. Each page is HTML at 816×1056, which is US Letter at 96 DPI.
2. Headless Chrome screenshots that page. The crop is the page only.
3. The JPEGs are stacked into one PDF, in page order.
4. The file is `public/brochure-demo/out/<slug>.pdf`. Page images are `public/brochure-demo/out/web/<slug>/p1.jpg` onward.

The renderer is `scripts/render_agent_brochure.py`. Do not run it unless the user asks. Running it rewrites `content/flipbooks/a1a-3d.html` and `content/flipbooks/lake-3d.html` from `content/flipbooks/7r-3d.html`.

## What is in the file

- Cover, interior pages, and a back page, in that order.
- A full-bleed photo spread is one photo across two facing pages.
- Facts, prices, and agent lines already on those pages.
- The street address is the download name. Do not put the price in the filename.

## What is not in the file

Viewer chrome, the lead form, the QR popover, copy and send controls, the page-turn shadow, and the "Made with foliostead.app" tag. Those live on the brochure page only.

Do not invent listing facts to fill a page. Do not scrape Zillow, Realtor, Redfin, Homes.com, or pull listing images off a brokerage site.
