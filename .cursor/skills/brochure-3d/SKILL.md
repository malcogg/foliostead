---
name: brochure-3d
description: How a Foliostead 3D interactive brochure page is built and what is on it. Use when creating or changing a flipbook, a 3D look-around, a /b/ brochure link, viewer chrome, or the pills on a photo spread.
---

# 3D interactive brochure

One brochure page in the browser. The PDF is a separate file of the same pages. The page-turn and the 3D look-around are this page.

## The link

Every brochure URL is `/b/` plus an unguessable slug from `src/lib/flip-link.ts`. Unknown slugs 404. Do not publish a fixed slug as the link. Do not mint a slug in the client except through `POST /api/flipbook`.

Sample kinds `7r`, `7r3d`, `16ft`, `hp`, `a1a3d`, and `ls3d` may still be minted signed out. The server rate-limits those mints. A customer kind such as `hastings` mints only for the signed-in Clerk owner of that brochure. The first owner mint stores the slug. A later mint returns that same slug.

Kinds, in order, live in `FLIP_KINDS`. Append a new kind. Do not insert one in the middle.

| Kind | File | What opens |
| --- | --- | --- |
| `7r` | `content/flipbooks/7r.html` | Page-turn only |
| `7r3d` | `content/flipbooks/7r-3d.html` | Page-turn plus 3D |
| `16ft` | `content/flipbooks/16ft.html` | Simplify Further 16ft Studio model |
| `hp` | `content/flipbooks/hp.html` | Harbor & Pine sample kit |
| `a1a3d` | `content/flipbooks/a1a-3d.html` | Page-turn and 3D in one book |
| `ls3d` | `content/flipbooks/lake-3d.html` | Page-turn and 3D in one book |
| `hastings` | `content/flipbooks/hastings-land.html` | Tiffany Baughn’s Hastings land book |

`a1a3d` and `ls3d` are one URL each. Do not draw two buttons that pretend to be a separate flipbook and a separate 3D tour. Those two books are the public samples. `7r` and `7r3d` stay in the kind list so an old link still opens. Do not link them from a page.

## What is on the page

Shared chrome is `public/assets/viewer-chrome.css` and `public/assets/viewer-chrome.js`, after `public/assets/qr.js`.

- Agent photo and name, and the street address with the price.
- Page-turn on desktop. One traveling shadow under the sheet. No curl, bounce, or sound.
- On a phone the pages stack. Do not squeeze a spread onto the phone.
- Copy link, with a "Copied" tooltip. QR code with no URL written under it. Send-to-someone. Download PDF, named with the street address.
- Desktop tag: "Made with foliostead.app".
- Floating request form on A1A #122 and Lake Shore #1008. It posts to `/api/leads`. Thanks shows only after the lead is saved and the agent email is accepted. Until the database and mail are connected, the form stays open.
- On a 3D spread, drag inside the photo. Glass pills use only facts already on the listing. Do not invent nearby places.

## Labeled AI walkthrough demo

`/walk/a1a-122-ai` is a public demo of four World Labs Atlas rooms built from the A1A #122 listing photos: living room, kitchen, primary bedroom, and balcony. The viewer keeps the line “AI-generated 3D from listing photos — layout may differ.” It is the 360 tour upsell demo. It is not a customer book, and it is not a real scan of the condo. Customer books still use real photos and real capture only.

## Facts

Use only facts already on the brochure. Do not rename the Harbor & Pine sample kit to Active Life, and do not rename an Active Life listing to Harbor & Pine.
