# Handoff

Read this before changing the product. The skills in `.cursor/skills/` are the detailed rules for each surface. This file is the map.

## The product

Foliostead makes one thing. A brochure is:

1. Magazine pages from a locked template, any length. Do not pad a short book.
2. A PDF of those pages.
3. A browser flipbook of those pages.
4. A 3D look-around on the photo spreads.

Those pages are one book. The flipbook, the PDF, and the editor all show the same pages. When someone hands over a finished flipbook, put that book in the account. Do not rebuild a different book on the editor canvas. The rule is `.cursor/skills/brochure-book/SKILL.md`.

A full-bleed photo uses one photo across two facing pages. Do not pad a short book.

Agents, builders, and later trades share one workspace. They differ only in how a property card gets filled: a page they own, files they upload, or later a brokerage MLS feed. Do not build a separate dashboard per trade.

## Run and ship

```bash
npm install
npm run dev
```

App: [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npm run build
```

Run both before a push. Pushing `main` deploys [https://www.foliostead.app](https://www.foliostead.app). Do not run `vercel --prod` here. `.vercel/project.json` points at an unused project named `foliostead`. The live project deploys from GitHub.

Package manager is npm. Do not add a second lockfile.

## Where files live

New pages are typed React routes in `src/app`. HTML already in `public/` stays until the phase in `docs/CURSOR_HANDOFF.md` that ports it, and Next.js still rewrites those clean URLs in `next.config.ts`. Changing `src/app/layout.tsx` does not change the homepage while `/` rewrites to HTML. Titles, descriptions, and the share image live in each HTML file until that page is ported. The homepage share image is `public/assets/og.jpg?v=3`.

`src/app/(dev)/kit/page.tsx` is the UI kit gallery. It answers 404 when `VERCEL_ENV` is `production`, so the live site does not publish it. Playwright sets no `VERCEL_ENV`, and the page renders for the suite.

| Path | What it is |
| --- | --- |
| `public/index-mosaic.html` | Homepage. `/` rewrites here. |
| `public/classic-home.html` | Old homepage. `/index.html` rewrites here. It stays unlinked. |
| `/dashboard`, `/guide`, `/dashboard.html` | 308 to `/app/brochures`. The static dashboard files are retired. `public/v2/v2.css` stays, because the homepage and other public pages still load it. |
| `public/pricing.html`, `public/agents.html`, `public/whats-new.html` | Public pages. |
| `public/alp/` | Active Life company page and the two agent pages. |
| `public/sf/` | Simplify Further company page. Models only. No agent page. |
| `public/assets/auth-sheet.js` | Sign-up and sign-in demo. |
| `public/assets/viewer-chrome.css`, `viewer-chrome.js` | Shared brochure chrome. |
| `content/flipbooks/` | Brochure HTML served at `/b/:slug`. |
| `public/brochure-demo/out/` | Rendered PDFs and page images. |
| `src/lib/flip-link.ts` | Mints and checks brochure slugs. |
| `src/components/ui/` | The one shared UI kit. |
| `src/app/(dev)/kit/page.tsx` | UI kit gallery. 404 on production. |
| `docs/CURSOR_HANDOFF.md` | The phase plan. Dated decisions there win where this file still lags. |
| `src/app/api/flipbook/route.ts` | `POST` to mint a slug. Sample kinds are public. A customer book is owner-only. |
| `src/lib/flip-mint.ts` | Owner check, stored slug, and the sample mint rate limit. |
| `src/app/b/[slug]/route.ts` | Serves the book, or 404. |
| `/walk/a1a-122-ai` | Labeled AI 3D demo of A1A #122: living room, kitchen, primary bedroom, balcony. The viewer says the layout may differ. This is the 360 tour upsell demo, not a customer book. |
| `scripts/render_agent_brochure.py` | Builds a PDF from the page HTML. Do not run it unless someone asks. It rewrites the A1A and Lake Shore books from the 7R book. |
| `.cursor/skills/` | Rules for the PDF, the 3D page, profiles, and email. |

Server code has one pattern. The route lives in `src/app`. The work lives in `src/lib`. `flip-link.ts` is the example. Do not put a new library, a database client, or a query inside an HTML page.

`cacheComponents` is on. Dynamic route params are a Promise. Do not add `export const dynamic` while that flag is on.

## Environment

`.env.example` lists the names. Copy it to `.env.local`.

`FOLIOSTEAD_LINK_SECRET` must be at least 32 characters. Without it, minting a `/b/` link returns 500. Never print the value, and never commit `.env.local`.

`DATABASE_URL` and `RESEND_API_KEY` are not in use. Leave them unset.

## Brochure links

Every flipbook URL is `/b/` plus a random slug from `mintFlipLink`. Kinds are `FLIP_KINDS` in `src/lib/flip-link.ts`. Append a new kind. Do not insert one in the middle.

The browser asks `POST /api/flipbook` for a slug. Do not mint a slug in client code. An unknown slug is a 404. Do not publish one fixed slug as "the" brochure link.

Sample kinds may be minted signed out, with a rate limit. A customer book mints only for its Clerk owner. The first owner mint stores `brochure.flip_slug`. A later mint returns that slug.

`7r` and `7r3d` are two links to the same house. `a1a3d` and `ls3d` are one link each: page-turn and 3D together. One open button when they are the same book.

## What is real, and what is a demo

Real:

- The sample books, the `/alp` pages, and the homepage.
- `/b/` links, when the secret is set.
- The PDF files already in `public/brochure-demo/out/`.

Demo, and it must stay honest:

- Sign-up and sign-in. A valid form opens `/dashboard`. Nothing is stored. The placeholders are Michael and `michael@example.com`. The only close control is the X.
- The dashboard. A visit starts empty. The wallet starts at 0 credits. Generate still quotes credits. Add credits opens a demo money sheet and charges nothing. Brand kit is a company name plus paper, ink, and accent. A visit starts on Foliostead's colors: paper `#F6F5F1`, ink `#0C0D0F`, accent `#FF5A1F`. The customer changes them. Those colors are applied to the cover for this visit and are not stored. There is no Active Life brand kit in the dashboard. The photo pages and the PDF stay the finished sample.
- The request-info form on A1A #122 and Lake Shore #1008 posts to `/api/leads`. The thanks state shows only after the lead is saved and the agent's email is accepted. Until `DATABASE_URL` and `RESEND_API_KEY` are set, the form stays open and does not say the note was sent.
- Send on a brochure posts to `/api/brochure-send`. Show "Email sent" only after the share is saved and the email is accepted. Until `DATABASE_URL` and `RESEND_API_KEY` are set, the route answers `not_connected` and the field stays open. The words are `.cursor/skills/brochure-send/SKILL.md`.
- MCP. `public/agents.html` describes `https://foliostead.app/mcp`. The URL does not answer. Keys are not issued. A future demo may quote a price and then stop. It must not mint a link.

## Rules that are easy to break

- Use facts already on the page. Do not invent a phone, an email, a price, a room, a nearby place, or a sales stat.
- Do not scrape Zillow, Realtor, Redfin, or Homes.com. A page the customer owns is the import source. An MLS feed comes later, through the brokerage, into the same property card.
- Do not draw a floor plan from photos. A plan page exists only when someone supplies the file, or a feed already labels one. If the slot is empty, leave the page out.
- Harbor & Pine (`hp.html`, `16ft.html`) is a separate sample kit. Do not rename it to Active Life. Do not rename an Active Life listing to Harbor & Pine.
- 7R is archived. Do not put 425 S Beach Rd #7R on the homepage, the dashboard, `/alp`, or an agent page. Its listing broker of record is Carla Ann Christenson, One Sotheby's International Realty, not Matthew Pfohl. The kinds `7r` and `7r3d` stay in `FLIP_KINDS` so an old link still opens. Public samples are 1660 S Highway A1A #122 and 220 Lake Shore DR #1008, both listed by Matthew Pfohl, Active Life Properties, LLC. Danny O’Connell has no brochure on his page until one of his own listings is finished. Do not invent one.
- Do not put a border or a radius on the Active Life logo image. The navy plate behind it is the background.
- `/alp/a1a-v2` was removed. Do not bring that walk-through back.
- `/walk/a1a-122-ai` is a labeled AI demo. Keep the on-screen line “AI-generated 3D from listing photos — layout may differ.” Do not present those rooms as a real scan of the condo, and do not put AI property imagery in a customer book.
- Prices live in `public/pricing.html` and in `P` and `PACKS` inside `public/dashboard/v2.js`. One credit is one cent. Do not change them as a cleanup. A brochure can be any length. Do not pad a short book. The $2.05, $2.81, and $4.01 cards are a 10-page example, not a cap.
- There is no Classic/Mosaic toggle. The mosaic homepage is the homepage.
- Do not add Clerk, a database, Resend, Stripe, or Firecrawl until the phase `docs/CURSOR_HANDOFF.md` names for that step. Firecrawl is the later reader for one page the customer owns. It is a paid call.

## Skills

| Skill | When it applies |
| --- | --- |
| `.cursor/skills/brochure-book/SKILL.md` | A finished book: the flipbook, the PDF, and the same pages in the editor. |
| `.cursor/skills/brochure-pdf/SKILL.md` | PDF, page count, the screenshot pipeline. |
| `.cursor/skills/brochure-3d/SKILL.md` | Flipbook, 3D page, pills, viewer chrome, `/b/` links. |
| `.cursor/skills/company-profile/SKILL.md` | `/alp` and a later brokerage page. |
| `.cursor/skills/agent-profile/SKILL.md` | An agent page. Later edits are the banner, the photo, and the bio. |
| `.cursor/skills/brochure-send/SKILL.md` | The email a visitor sends. Not connected yet. |

`public/downloads/foliostead-skill/SKILL.md` is a draft for outside agents. It is not the engineering source of truth.

## Samples

| Book | Kind | Pages | Where it appears |
| --- | --- | --- | --- |
| 1660 S Highway A1A #122, Jupiter | `a1a3d` | 14 | Public sample. Matthew Pfohl. |
| 220 Lake Shore DR #1008, Lake Park | `ls3d` | 15 | Public sample. Matthew Pfohl. |
| 425 S Beach Rd #7R, Tequesta | `7r`, `7r3d` | 8 | Archived. Not linked. Carla Ann Christenson, One Sotheby's. |

Company page: `/alp`. Agents: `/alp/danny-oconnell`, `/alp/matthew-pfohl`. Facts for those pages live in the HTML and in the profile skills. Do not copy them into a second source.

## What to do next

Work in this order. Do not skip ahead.

1. Keep the book, the PDF, and the look-around correct. New work goes in the files that already do that job.
2. Follow this document, `docs/CURSOR_HANDOFF.md`, and the skills. New pages are TSX. One shared UI kit lives in `src/components/ui`. Feature components live in `src/components/{marketing,intake,app,editor,viewer}`.
3. New server behavior is a route in `src/app` and a function in `src/lib`.
4. A database, auth, Stripe, and Firecrawl come in only in the phase `docs/CURSOR_HANDOFF.md` names. The tables are company, agent, brochure, share, and lead. Fields an automation may name: `brochure.street_address`, `brochure.price`, `brochure.url`, `agent.name`, `lead.email`. Auth stays a demo until those rows exist. Uploads and page-reading wait on the same decision, because the files need a home.
5. Lint, typecheck, build, and the Playwright suite before a push. The suite runs in CI from Phase 0. Do not add an error tracker or a docs generator until something has broken twice.

The Listings screen is the future intake: one card, filled from a page they own or from files they upload. MLS is a later row on that same card for a brokerage. A floor plan is an optional slot on the card and a page in the book only when a file is there.
