# Foliostead: Cursor handoff and production migration plan

Revised 15 Dec 2026 for Cursor (and any developer) to implement in production **when Michael says go**. Nothing here has been built in the repo. Read this file, then `docs/MIGRATION_MAP.md` (every mockup screen mapped to its existing file, action and target route), then `docs/HANDOFF.md` and `.cursor/skills/` in the repo. Where this file and HANDOFF.md disagree, the **dated decisions in section 1** win, and HANDOFF.md is updated in the Phase 0 PR.

**Planned against:** `malcogg/foliostead` `origin/main` at **`4506ad3`** (12 Dec 2026, "Let the dashboard sidebar collapse to an icon rail…"). If `main` has moved, re-read the files named in the migration map before starting a phase.

**Read first:** the "Non-negotiable: pixel-perfect TSX" section just below. Then:

**How to use this:** section 11 is the build plan. It has 14 PR-sized phases (0 to 12 with 2a and 2b). Michael gives Cursor one phase prompt at a time (each starts with the preamble in 11.2), reviews the Vercel preview, and merges. No phase pushes to `main`.

Package contents (this folder): `index.html` (screen index), `screens/` (27 clickable mockups), `mindmap.html` (user-flow mind map with event slots), `events.csv` / `events.json` (event catalog), `flipbook-prototype/` (copy of the approved premium playground), `shots/` (screenshots), `scripts/` (generators), `docs/MIGRATION_MAP.md`, this doc.

Labels used below: **[EXISTS]** in the repo today · **[PROTOTYPE]** built on the box, not in the repo · **[NEW]** to build · **[PROPOSED]** a recommendation Michael has not approved · **(est.)** an estimate, not a measurement.

---

## Non-negotiable: pixel-perfect TSX

**What Michael wants, in one sentence:** every screen looks **exactly** like its mockup, and is built as **typed React/TSX components** in the Next.js App Router so the site stays fast and scalable.

**Why this section exists.** An earlier Cursor pass built the site pages as static HTML in `public/` (that is why `index-mosaic.html`, `pricing.html`, `dashboard.html`, `all.html` and the `/alp` pages are still HTML today, with Tailwind loaded from a CDN). That does not scale, cannot share components or typed data, and is slow. It was wrong, and it must not happen again. The mockups in this pack are HTML only because they are pictures of the design; **they are never code to ship**.

**The rules**
1. **The mockups are the visual source of truth.** `screens/*.html` and the screenshots in `shots/` define spacing, type (family, size, weight, line height), colour, radius, shadows, icons, hover/focus/empty/error states and copy. Match them **exactly** at **1440 px desktop and 390 px mobile**. "Close" is not done; the visual-regression gate (11.3) decides.
2. **Build it as typed React/TSX App Router components with Tailwind 4.** Colours, radii, type scale and spacing are `@theme` tokens in `src/app/globals.css` (ported from `assets/app.css`), not hex codes sprinkled through components. Routes are `page.tsx` and `layout.tsx`; server components by default; small `"use client"` leaves.
3. **Extract repeated UI into shared components** (`src/components/ui` and the per-area folders in Phase 0). The sidebar, icon button, tooltip, pill, tabs, table, brand-kit editor and page canvas are each written once. Data comes in through **typed props or typed server data** (`src/lib/…`, fixtures in `src/lib/demo` until Phase 6). No sample numbers, names or lists hard-coded inside markup.
4. **Forbidden, with no exceptions:** (a) any `.html` file in `public/` for a ported route, and any new static HTML or JS page; (b) `next.config.ts` rewrites whose destination is an `.html` file; (c) `dangerouslySetInnerHTML` with mockup or page markup (only a JSON-LD `<script>` is allowed, with a comment); (d) `<iframe>` of a mockup or a static page (the flipbook is a component, not an iframe); (e) copy-pasting mockup HTML or CSS wholesale into a component or stylesheet (read it, then **rebuild** it from tokens and components; copying the approved flipbook viewer's CSS in Phase 4 is the one allowed exception because that design is frozen); (f) the Tailwind CDN script or any other CDN script; (g) importing anything from `docs/mockups/` into `src/`.
5. **Homepage exception (Michael, 16 Dec 2026):** `/` is today's live homepage ported 1:1 with only a hero link-paste input added. `screens/00-homepage.html` and `shots/00-homepage-*` are not references; delete any `e2e/visual/baselines/00-homepage-*` files. See Phase 10.
6. **Differences from a mockup need Michael's written OK** in the PR (see 11.3). Real data replacing sample data is handled by masking, not by loosening the threshold.
7. **Enforced, not trusted:** the visual-regression gate, the dead-click crawler, a CI check that fails on forbidden patterns, and branch protection make these rules merge-blocking (11.3).

**AGENTS.md amendment text (Phase 0 pastes this verbatim into `AGENTS.md`, replacing "Public pages are HTML in `public/`…" and "Do not split the site into feature folders…")**

```
## Pixel-perfect TSX (Michael, 15 Dec 2026)

Every page is a typed React/TSX App Router route built with Tailwind 4 tokens from src/app/globals.css. It must match its mockup (docs/mockups/screens and the shots in e2e/visual/baselines) at 1440 and 390 wide. The visual-regression test and the dead-click crawler must pass before merge.

Not allowed: .html files in public/ for any route, rewrites to .html, dangerouslySetInnerHTML of page markup, iframes of mockups or static pages, pasting mockup HTML or CSS wholesale, the Tailwind CDN. Build the markup from shared components in src/components (ui kit first), and feed them typed props or typed server data, not hard-coded markup.

Shared UI lives in src/components/ui (one kit, no second library). Feature components live in src/components/{marketing,intake,app,editor,viewer}. Server logic stays in src/lib, with the route in src/app. Databases, auth, Stripe and Firecrawl come in only in the phase docs/CURSOR_HANDOFF.md names for them.
```

---

## 1. Direction and decisions

### Product
- **The flipbook and the downloadable PDF are the core product and the top priority.** Everything else supports them. Real estate first, but the same workspace serves products, businesses, hospitality and events (the `/all` request form already lists those categories).
- **Polish, never redesign.** Michael's existing brochure design (the agent-brochure templates in `scripts/render_agent_brochure.py`, the CSS 3D leaf flip engine in `content/flipbooks/lake-3d.html`, `public/assets/viewer-chrome.*`) is the anchor.
- **The approved premium playground** (Michael: "i love it all") lives at `/workspace/flipbook-playground` on the box and is copied here as `flipbook-prototype/`. Seven features as toggles: wide format, theater mode, reading light, story chapters, drag-to-turn (no curl), slow photo motion, matching wide story PDF. A flicker fix is being done on the playground separately; re-copy it before porting.
- **3D is optional, never the lead.** A Gaussian-splat walk becomes an "Explore" page inside the flipbook. Built only from real on-site capture that follows the Foliostead capture guide. Route: World Labs **Atlas v2** (multi-image real frames; refined ≈ $5 per space, draft ≈ $0.50) or open source (COLMAP/GLOMAP + Brush or gsplat → SPZ → Spark viewer). **Marble API sunsets 8 Jan 2027, so build on Atlas only.** Prior viewer prototype: `/workspace/foliostead-3d-walkthrough` (Spark + three.js, collision walking, stops). The existing 360° look-around page stays.
- **No AI-generated property imagery.** Every pixel a buyer sees is a real photo or real capture. We teach capture instead (screen 00b) and check uploads (04/04e, 07).
- **Homepage 3D direction (a later add-on after Phase 10, not a numbered phase):** PeachWeb-quality 3D (three.js / React Three Fiber, GSAP ScrollTrigger, Lenis, Blender assets Michael can make). Recommended concept: **"Photos to Folio" → "Living Folio"**: real photos scatter and snap into a brochure grid, the book opens and hands off to the live, turnable flipbook. Source: direction doc Page https://cursor.com/canvas/store-e7f4ef35-2646-4c78-a47a-24b1c7f84ffb/a398e918-9ecf-4f42-bb00-f3bd6456aec8 and roadmap/competitor Page https://cursor.com/canvas/store-e7f4ef35-2646-4c78-a47a-24b1c7f84ffb/c36ea3f3-26e0-4098-81b9-0b96ecccdbe9

### Dated decisions

| Date | Decision | Replaces |
| --- | --- | --- |
| 15 Dec 2026 | **No page cap.** A brochure can be any length. The 25-page story with a contents page and chapter cards is fine. Per-page credit pricing stays as is (15 credits a page). | HANDOFF.md "1 to 20 pages … Do not add a 21st page", brochure-pdf SKILL.md "1 to 20 pages … Free is capped at 10" |
| 15 Dec 2026 | **Free plan gets full functions and features**: any length, every premium flipbook toggle (wide, theater, reading light, chapters, drag-to-turn, photo motion, matching PDF). Free still gets 200 credits a month. | v2.js Free plan (`maxPages:10`, locked features), pricing.html Free card |
| 15 Dec 2026 | Premium features ship as **toggles**: theater + interactive links standard; the rest are agent-chosen presentation styles. 3D walk is a separate add-on (paid status is an open question). | n/a |
| 15 Dec 2026 | **Sign-up sits at step 09, after preview and before checkout/publish** (see 3.2). | Dashboard demo where sign-up opens the dashboard first |
| 15 Dec 2026 | **Production is TypeScript and React only.** No static HTML pages in the shipped site. Fast (server components, minimal client JS, `next/image`, route-level code splitting), scalable (typed data, one UI kit), friendly (the UI rules below). The mockups are pictures of the design, not code to ship. | HANDOFF.md and AGENTS.md "Public pages are HTML in `public/`"; the earlier suggestion to keep `/capture-guide` as static HTML |
| 15 Dec 2026 | **Everything is pixel-perfect to the mockups and built in TSX** (typed components, Tailwind 4 tokens). A visual-regression gate against the mockup shots, the dead-click crawler and a no-HTML check are required for merge. Cursor must never again build pages as static HTML. | the earlier static-HTML pages in `public/` |
| 15 Dec 2026 | **Migration is phased: one branch and one PR per phase, never a direct push to `main`.** Existing production pages are updated, replaced or retired per `docs/MIGRATION_MAP.md`. | the 4-phase estimate in the first handoff |
| 15 Dec 2026 | **A Playwright dead-click test runs in CI** from Phase 0 and every new route is added to it. | HANDOFF.md "Do not add a test framework until something has broken twice" |
| 15 Dec 2026 | Auth, database, storage, Stripe and Firecrawl are in scope **as the phases reach them** (Phase 6 onward), after Michael picks the providers. | HANDOFF.md and AGENTS.md "Do not add Clerk, a database, Resend, Stripe, or Firecrawl until in scope" |
| Earlier (HANDOFF) | Do not scrape Zillow, Realtor.com, Redfin or Homes.com. Import from a page the customer owns, or uploads. MLS feed later via the brokerage onto the same property card. Firecrawl is the later reader for one owned page (paid call). | stays |
| Earlier (HANDOFF) | Never draw a floor plan from photos. Plan page only when a file is supplied. Never invent facts. 7R is archived. Brokerage name is "Active Life Properties, LLC". One shared workspace for agents, builders and trades. | stays |

### What the page-cap removal changes (done across Phases 0, 1, 2a and 12; the list is the checklist)
1. `docs/HANDOFF.md` line 9 and line 14, `.cursor/skills/brochure-pdf/SKILL.md` line 12: replace the 1–20 rule with "any length; don't pad".
2. `public/dashboard/v2.js` (do not edit it: it is deleted in Phase 2b; its plan logic is re-typed in `src/lib/pricing.ts` without caps or locks in Phase 1): `FEATURES.pages20`, plan objects (`maxPages:10` / `maxPages:20` on lines 39, 50, 61), the page-count select (line 495 loops `n<=20`), the `v2-overcap` marking (line 278), the "of N max" counter and lock button (line 280), Free strip copy (line 37), upgrade copy (lines 452, 459, 460, 513). Do not change `P` or `PACKS`.
3. `public/pricing.html` (lines 46, 48, 50) and `public/index-mosaic.html` ("Up to 20 pages" float at line 740, lines 1176, 1194, 1548, 1549) and `public/dashboard.html` line 72: remove the 20/10-page copy. Keep "Per page" pricing.
4. **PDF pipeline:** the target renderer must not assume a page count (today's `render_agent_brochure.py` is a fixed 8-page structure that rewrites A1A/Lake Shore from 7R; do not run it unless asked). Long books: paginate in the print route, stream to storage, and set a sane render timeout per page (est. 1–2 s a page in headless Chrome).
5. **Flip engine:** the playground already turns 25 pages. For long books, only mount the faces for the current spread ±2 and lazy-load images (the playground's `data-src` pattern), so DOM and memory stay flat. Thumbnail strip must virtualise past ~40 pages (est.).
6. Analytics/chapters: chapter menu and progress ribbon scale to any length (already data-driven in `story.js`).

### Production rules (Michael, 15 Dec 2026)
1. **TypeScript and React only.** Every page is an App Router route. No `.html` files in `public/` at the end (a CI check enforces it in Phase 12). No CDN scripts.
2. **Fast.** Server components by default; `"use client"` only for leaves (forms, popovers, the viewer engine, the editor); heavy code behind `next/dynamic` so it is its own route chunk; `next/image` and `next/font`; budgets in 11.0.
3. **Scalable.** One typed UI kit (`src/components/ui`), one typed `Book` model shared by editor, viewer and PDF, one pricing module (`src/lib/pricing.ts`), route groups per surface, server logic in `src/lib`.
4. **Friendly.** The UI rules below apply to every route and are enforced by the CI click test.
5. **Flipbook and PDF first.** 3D (World Labs Atlas, real captures only, never AI-generated imagery) and 360° are optional pages inside the flipbook, never the lead. No page cap. Free gets full features. Premium flipbook features are toggles. 1 credit = 1 cent.
6. **Keep what exists.** Brand defaults (paper `#F6F5F1`, ink `#0C0D0F`, accent `#FF5A1F`), credit prices, `/b/` slug rules, sample books, demo-honesty rules. There is **no existing auth, payment, database or storage** in the repo to keep (section 2).
7. **Approved flipbook viewer is ported, not redesigned.**

### UI rules (Michael's review, 15 Dec 2026): apply to every screen
1. **Inline editing, no side forms.** Brochure content is edited on the page itself (`contenteditable` or a rich-text layer such as Tiptap/ProseMirror over the rendered page). The page or spread is big and centred. Selecting text opens a small floating format bar (bold, italic, size −/+, align, brand colour, link, Rewrite · 3 cr). Clicking a photo opens a small popover: swap (picker of this listing's photos), crop/reposition (drag + scroll zoom), upload, caption on/off, remove. No form panels for page content. Facts that drive many pages (price, beds, HOA) stay in Review (03) and are reached from the editor's right rail.
2. **Icon + tooltip controls.** Page and book controls are compact icon buttons (lucide-style, 34 px hit area). Every icon button has a `title` **and** a styled tooltip that shows on hover **and** keyboard focus (`aria-label` = same text). Mockups use `data-tip` + CSS (`assets/app.css`); production can use Radix Tooltip.
3. **Collapsible sidebar.** Dashboard and editor share one sidebar: icon + short label when expanded, icons only when collapsed, tooltips on the right when collapsed. A toggle button in the sidebar header switches it; the state is remembered in `localStorage` (`fs-side`; the editor uses its own key and starts collapsed). Mobile: the sidebar is an off-canvas drawer behind a menu button. Every item navigates: Brochures, Leads, **Showings** (= Leads filtered to showings, `/leads#showings`), **Automations** (= Leads follow-up sequence, `/leads#follow-ups`), Analytics, Brand kit, 3D & add-ons, Billing, Settings, API / MCP (`/settings#api`), Notifications. Hash tabs must select the tab and highlight the sidebar item.
4. **Minimal text.** Short labels, icons instead of explanatory paragraphs, status as small pills. Helper copy goes into tooltips or an "i" popover (hover/focus shows, click pins, Esc closes). No paragraph explains a control that a label + icon can carry. Don't add features to fill space.
5. **No dead clicks.** Every link, button, tab, chip, toggle and sidebar item either navigates, changes the view in place (tabs filter content, toggles flip, pickers select), or shows a clear toast when the action is out of scope. A link to the page you're on shows "You're on this page" instead of silently reloading. Already-selected options confirm with a toast.
6. **Click-test requirement (CI).** Ship a Playwright crawler like `scripts/qa_clicks.py`: load every route, click every nav item, tab, button, link, toggle, chip and option, and fail the build on any **dead click** (no navigation, no new tab/download, no DOM change, no toast), any console error, or any 4xx/5xx asset. Pair it with interaction tests for things a crawler can't reach (`scripts/test_editor.py`: format bar, photo popover, crop, layout, sidebar persistence, Showings tab). Mockups: 978 clicks, 0 dead, 21/21 interaction checks.

---

## 2. Current state

### In the repo today [EXISTS] (`origin/main` `4506ad3`, 12 Dec 2026; read-only review copy: `/workspace/foliostead-review/foliostead`)
- Next.js **16.5.1**, React **19.3.1**, Tailwind **4.3.3** via `@tailwindcss/turbopack`, TypeScript 5, ESLint 10, npm. Dependencies: next, react, react-dom only. `cacheComponents: true` and `partialPrefetching: true` (dynamic params are a Promise; don't add `export const dynamic`). Pushing `main` deploys foliostead.app via GitHub → Vercel.
- **No React pages.** `src/app` has `layout.tsx` (Geist fonts), `globals.css` (paper, ink, muted, line, accent tokens) and route handlers only. **Every visible page is static HTML in `public/`**, mapped to clean URLs by `beforeFiles` rewrites in `next.config.ts` (`/`, `/index.html`, `/dashboard`, `/guide`, `/a/*`, `/alp*`, `/sf`, `/all`, `/any-brand`). A `beforeFiles` rewrite wins over an App Router route, so each port deletes its rewrite.
- **Route handlers:** `POST /api/flipbook` (mints a slug), `GET /b/[slug]` (serves `content/flipbooks/*.html` or 404), `POST /api/request-brochure` (Resend REST call if `RESEND_API_KEY` is set; has a hard-coded fallback recipient and sender). `src/lib/flip-link.ts`: HMAC random slugs, `FLIP_KINDS` append-only, needs `FOLIOSTEAD_LINK_SECRET` (≥ 32 chars).
- **Not on GitHub:** `src/lib/brochure-send.ts` and `POST /api/brochure-send` (locked email; `saveAndSend` returns `not_connected`) exist only as uncommitted files in the review copy, which also has 2 unpushed commits and uncommitted viewer-chrome edits. Commit them before Phase 8.
- **Auth: none.** `public/assets/auth-sheet.js` is a demo that opens `/dashboard` and stores nothing. **Payments: none.** The wallet "Add credits" sheet is a demo. **Database: none.** **File storage: none** (sample images and PDFs are committed under `public/`). **CI and tests: none** (no `.github/`; README: "There is no test suite yet").
- **Demos (must stay honest):** auth sheet, dashboard (`public/dashboard.html`, `dashboard/dash.js`, `v2.js`: listings, brochures, leads, showings, automations, brand kit, wallet, usage, API keys/MCP), request-info form, send via `mailto:`, MCP description at `public/agents.html`. Tailwind is loaded from `cdn.tailwindcss.com` on `index-mosaic.html`, `all.html` and `classic-home.html`.
- **Pricing source of truth:** `public/pricing.html` and `P` / `PACKS` in `public/dashboard/v2.js` (moved verbatim to `src/lib/pricing.ts` in Phase 1). 1 credit = 1 cent. `P={discover:9,import:16,page:15,premium:5,d3:40,nearby:66,copyBasic:10,copyPrem:40,rerender:25,pdf:25,hostMonth:30,lead:10,email:1,insights:10,domain:300,badge:10}`. Packs $10→1,000 · $20→2,100 · $50→5,500 · $100→11,500 · $250→30,000. `v2.js` also defines three plans (free, payg, power) with feature locks, a 10-page Free cap and a 20-page paid cap.
- **Brand tokens:** site paper `#F6F5F1`, ink `#0C0D0F`, accent `#FF5A1F` (index-mosaic, dash.css, globals.css). Brochure template: paper `#FBFAF7`, ink/panel `#101B3A`, accent `#B08D4C`, Fraunces + DM Sans (fonts in `public/brochure-demo/assets/fonts/`). The marketing site headings use Instrument Serif + Inter, `layout.tsx` loads Geist, these mockups use Fraunces + DM Sans as briefed. **Decide one** before Phase 0 (open question 9).
- **Planned in HANDOFF, not built:** database (tables company, agent, brochure, share, lead), auth provider, Stripe, Resend (wired), Firecrawl, file storage.

### Prototypes on the box [PROTOTYPE]
| Prototype | Path | Status |
| --- | --- | --- |
| Premium flipbook playground (approved) | `/workspace/flipbook-playground` (copy: `flipbook-prototype/`) | Toggles via URL `?wide=1&theater=1&light=1&chapters=1&drag=1&motion=1&pdf=1&page=N`; `site/assets/playground.js` (leaf engine from lake-3d.html + toggles), `playground.css`, `story.js` (25-page story), `print.html` + `scripts/make_pdf.py` |
| 3D walkthrough viewer | `/workspace/foliostead-3d-walkthrough` | Spark + three.js; the single-photo #122 demo stays internal (violates the no-AI-imagery rule for customers) |
| Phone depth brochure | `docs/mobile-brochure-next.md` (saved spec) | Do not build until asked |

### Screens: EXISTING (improved) vs NEW
| # | Screen | Badge | Builds on |
| --- | --- | --- | --- |
| 00 | Homepage | EXISTING, KEPT AS IS | `public/index-mosaic.html`; only change: link-paste input added in the hero. `screens/00-homepage.html` is NOT a reference. |
| 00b | Capture guide | NEW | direction doc capture section |
| 00c | Pricing | EXISTING | `public/pricing.html` (Free card updated) |
| 01 | Source: paste link / upload | EXISTING | dashboard Listings import card |
| 01e | Import failed / unsupported source | STATE | n/a |
| 02 | Import in progress | NEW | n/a |
| 03 | Review details | NEW | Listings property card |
| 04 / 04e | Photos & story / low-quality photos | NEW / STATE | playground chapters |
| 05 | Branding | EXISTING | dashboard brand kit |
| 06 | Style & presentation | NEW | playground toggles |
| 07 | Add-ons (360°, 3D walk) | NEW (360° EXISTS) | 360 look-around, 3D prototype |
| 08 | Preview (flipbook + PDF) | EXISTING | `/b/` viewer + PDFs |
| 09 | Account | EXISTING | auth-sheet demo |
| 10 / 10e | Checkout / payment failed | EXISTING / STATE | wallet "Add credits" demo |
| 11 | Publish & share | NEW | send (mailto), QR, `/api/flipbook` |
| 12 / 12e | Brochures / empty | EXISTING / STATE | dashboard Brochures |
| 13 | Brochure editor | NEW | n/a |
| 14 | Leads | EXISTING | dashboard Leads demo |
| 15 | Analytics | NEW | Insights add-on (priced, not built) |
| 16 | Brand kit | EXISTING | dashboard brand kit |
| 17 | 3D jobs & add-ons | NEW | n/a |
| 18 | Billing & credits | EXISTING | wallet + usage demo |
| 19 | Settings & team | NEW | API keys/MCP page exists |
| 20 | Notifications | NEW | n/a |

---

## 3. User flow

### 3.1 Start points
1. **Homepage link paste** (00) → creates an anonymous draft → 02.
2. **Upload photos** (00 / 01) → 03 with facts empty.
3. **Shared brochure viewer** (referral): "Made with foliostead.app" → 00/01, attribution kept.
4. **Returning agent** signs in → 12 (drafts and new leads surfaced).
5. **AI agent via MCP** (later; `agents.html` describes it, keys not issued).
6. Capture guide / pricing visit → 01.

### 3.2 Main path and the sign-up gate
00 → 01 Source → 02 Import → 03 Details → 04 Photos & story → 05 Branding → 06 Style → 07 Add-ons → 08 Preview → **09 Account** → 10 Checkout → 11 Publish → 12–20 Dashboard.

**Why sign-up sits at 09:** the expensive-feeling part (seeing your own book) costs us one import and a preview render, so we let it happen anonymously; that's the hook. Everything after needs an owner row: minting a `/b/` link (the roadmap mints links only for signed-in owners), storing uploads beyond 7 days, receiving leads, and billing. Anonymous drafts live 7 days keyed to a signed cookie [PROPOSED]; the import (16 cr) and render costs are only charged at publish. Abuse control: rate-limit anonymous imports per IP (Upstash [NEW]) and cap anonymous uploads (e.g. 60 photos, est.).

### 3.3 Branches
- Import: success → 03 · unsupported source → 01e (left card) · blocked/timeout/no photos → 01e (right card), continue with partial data.
- Photos: checks flag → 04e (Replace / Continue; PDF marked "screen quality").
- Add-ons: 3D finishes **after** publish; the Explore page appears when ready; re-shoot path.
- Checkout: success → 11 · failure → 10e (draft kept).
- Lifecycle: viewed, lead captured, showing requested, follow-ups (day 1/3/7/14), 3D draft/refined/re-shoot/failed, weekly digest, edit/re-render, view allowance, sold/archive, monthly credits, low/zero balance, auto-refill, (optional) plan renew/fail, team invites, password reset, deletion. All in `mindmap.html`.

### 3.4 Screen → route map
The full table (existing file, action, components, data) is in `docs/MIGRATION_MAP.md`. Routes, in one view:

| # | Mockup file | Production route (App Router) |
| --- | --- | --- |
| 00 | live `public/index-mosaic.html` (not `screens/00-homepage.html`) | `/` (`(marketing)/page.tsx`, replaces `index-mosaic.html`; same page plus the hero link input, which posts to `/api/drafts`) |
| 00b | `screens/00b-capture-guide.html` | `/capture-guide` (TSX) |
| 00c | `screens/00c-pricing.html` | `/pricing` (TSX, replaces `pricing.html` and `pricing-tool.html`) |
| 01–08 | `screens/01-start.html` … `08-preview.html` | `/new` then `/new/[draftId]/{import,details,photos,branding,style,addons,preview}` (01e, 04e are states of `/new` and `/photos`) |
| 09 | `screens/09-account.html` | `/new/[draftId]/account` and `/sign-in` (provider component) |
| 10 / 10e | `screens/10-checkout.html` | `/new/[draftId]/checkout` and `/app/billing` (10e is a state) |
| 11 | `screens/11-publish.html` | `/app/brochures/[id]/share` |
| 12 / 12e | `screens/12-brochures.html` | `/app/brochures` (`/app` redirects here; `/dashboard` and `/guide` 308 here) |
| 13 | `screens/13-editor.html` | `/app/brochures/[id]/edit` |
| 14 | `screens/14-leads.html` | `/app/leads?tab=…` (all, new, showings, follow-ups) |
| 15–20 | `screens/15-…` to `20-…` | `/app/analytics`, `/app/brand`, `/app/addons`, `/app/billing`, `/app/settings?tab=…`, `/app/notifications` |
| viewer | (existing) | `/b/[slug]` (same URL; legacy kinds keep opening; new books render through `/view/[bookId]`) |

Tab state is the `?tab=` query (readable on the server), not a URL hash. The app pages are the first React pages in this repo. Keep one design system: port `assets/app.css` tokens into Tailwind 4 `@theme` in `src/app/globals.css` and build one UI kit in `src/components/ui` (the rule against a second component library in AGENTS.md is amended in Phase 0 to allow exactly this one).

---


## 4. Per-screen requirements and data

- **00 Homepage (Michael, 16 Dec 2026): today's homepage, unchanged, plus one hero link input.** URL input + "Build my brochure", "Or upload photos", added inside the existing hero. Source rules line (owned site, brokerage page, IDX on own site; not Zillow/Realtor/Redfin/Homes.com). 3D hero slot is a later add-on after Phase 10. Writes: `draft{source_url}`. Events: hero_link_submitted.
- **00b Capture guide:** stills / 360 / walk tiers; 7 walk steps; weak spots; download one-page PDF. Content from the direction doc.
- **00c Pricing:** existing table untouched; Free card per 15 Dec decision; 3D Walk card marked proposal.
- **01 Source:** tabs link / upload / manual; rights checkbox (required); industry select; "What you'll need". Validates URL against a blocklist (zillow.com, realtor.com, redfin.com, homes.com) **before** any paid call.
- **02 Import:** job steps with status (read page, facts, photos, agent, quality checks, story draft, card). Poll `GET /api/drafts/[id]/import` every 1.5 s or SSE. Shows found facts and photo thumbnails as they arrive. Charge 16 cr at publish, not here.
- **03 Review details:** fields with provenance tags (From page / Missing / You added): street, city/state/ZIP, price, beds, baths, sq ft, year built, price per sq ft, HOA, MLS #, parking, open house; description (Rewrite section · 3 cr from `pricing.html`); features chips; agent name, brokerage, office phone, email, license #; floor plan file slot (optional; page only if a file exists); "I confirm facts and photo rights" (required). Blank fields never print.
- **04 Photos & story:** chapters (default: Arrival, The residence, Kitchen and den, The primary suite, On the water, The community, Details and contact), drag between chapters, cover star, page counter (no cap), toggles for chapters and full-bleed spreads, quality chips linking to 04e and the guide.
- **04e Photo issues:** per-photo checks (resolution vs print need: a letter spread is ~5100 px wide at 300 dpi; aspect; blur; exposure; duplicates). Sample is real: all 16 Lake Shore files are 1024 px web copies and two are 16:9.
- **05 Branding:** brand kit = company, name on brochure, phone, email, headshot, logo (Active Life logo sits on its navy plate, no border or radius), paper/ink/accent; "save to brand kit". Live cover preview.
- **06 Style:** layout (Classic portrait 816×1056 · Wide story 1056×816 · Cinematic phone scroll) + the toggle list in section 10; live iframe preview of the flipbook.
- **07 Add-ons:** 360° page (EXISTS, 40 cr, up to 4 supplied panoramas); 3D Walk upload per space with check status, route, price note; "finishes after publish" note; PDF fallback = real photo + "Scan to walk through" QR.
- **08 Preview:** flipbook + PDF side by side; Flipbook / PDF / Phone tabs; summary (photos used, blanks hidden, agent card + request form on last spread, floor plan page omitted when no file).
- **09 Account:** Google + email/password, 6-digit verification; claims the anonymous draft.
- **10 Checkout:** plan (Free current / Pay as you go), packs from `PACKS`, auto-refill (exists in dashboard demo), quote (import 16 + pages × 15 + PDF 25 + add-ons, minus free monthly credits), Stripe Payment Element [NEW]. Sample quote: 16 + 375 + 25 + 40 = 456 cr; 200 free applied → 256 due; $10 pack.
- **10e Payment failed:** decline message, draft kept, retry or finish later.
- **11 Publish & share:** `/b/` link + copy, email to client (locked email; success only after share saved and provider accepts), embed iframe, QR PNG/SVG (`public/assets/qr.js` exists), PDF downloads (wide story + portrait), social sizes 1:1, 4:5, 9:16.
- **12 Brochures:** cards + table (status Live/Draft/Archived, views 30 d, leads, updated), search by address/MLS #, toast area. **12e:** first-visit empty state.
- **13 Editor:** full-height workspace: top bar (back, title, Live pill, autosave state, undo/redo, zoom −/Fit/+, desktop/phone view, preview, share, Publish); compact vertical page strip on the left (any count, add page); the page big and centred with **inline editing** (UI rule 1); a floating page bar under the canvas (prev/next, page n / N, layout popover: text + photos / full-bleed photo / text only, duplicate, hide in book, delete); a right icon rail for book-level controls (Facts → 03, Photos + chapters → 04, Brand → 05, Style → 06, Add-ons → 07, Analytics → 15, Status popover: Live / Under contract / Sold / Archived). Keyboard: ←/→ pages, Esc closes popovers and ends crop. Re-render counter (first 3 in 30 days free, per pricing) stays. Mockup wires inline editing on page 6 ("The water is on the balcony."); other pages show their rendered image.
- **14 Leads:** stats; inbox with tabs All / New / Showings / Follow-ups (hash-addressable; Showings adds the upcoming-showings list with Confirm/Reschedule, Follow-ups shows the sequence toggles); row select; detail with suggested reply, timeline and icon actions (reply, call, mark showing, archive); CSV export. Answers only from listing facts.
- **15 Analytics:** views, avg time, read-to-end, shares/downloads, views per day, chapter drop-off, most time on photo, sources, devices, features used.
- **16 Brand kit:** default kit, colors + type, team rules (lock for agents) [PROPOSED], other kits.
- **17 3D jobs:** per space: step, status, notes, actions; pipeline; alerts.
- **18 Billing:** balance, plan, auto-refill, ledger, add credits, low-balance rule, payment method.
- **19 Settings & team:** tabs Workspace / Team / Notifications / API · MCP (hash-addressable). workspace, industry, time zone, custom domain (300 cr/mo, exists in pricing), team roles, notification preferences per channel, API keys/MCP.
- **20 Notifications:** feed with tabs All / Leads / 3D / Billing / Views; mark read; preferences shortcut to `/settings#notify`.

Mockup sample data: Matthew Pfohl's 220 Lake Shore DR #1008 (facts from the repo: $1,895,000; 3 bd + den; 3 full + 1 half ba; 2,232 sq ft; built 2025; $849/sq ft; HOA $7,686 per quarter; MLS B26102093; Active Life Properties, LLC; office 561.220.2329). Dashboard numbers and lead names are illustrative and labelled so.

---

## 5. Data model [NEW, PROPOSED]

HANDOFF.md names five tables (company, agent, brochure, share, lead) and the automation fields `brochure.street_address`, `brochure.price`, `brochure.url`, `agent.name`, `lead.email`. Keep those names; add the rest.

| Table | Key fields | Notes |
| --- | --- | --- |
| **company** (workspace) | id, name, industry, timezone, custom_domain, plan, created_at | One shared workspace for agents, builders, trades |
| **agent** (user + member) | id, company_id, auth_user_id, name, email, phone, license_no, headshot_asset_id, role (owner/admin/agent), notification_prefs jsonb | `agent.name` kept |
| brand_kit | id, company_id, name, company_name, paper, ink, accent, panel, font_display, font_text, logo_asset_id, locked_fields[] , is_default | Today: company + paper/ink/accent |
| listing (property card) | id, company_id, agent_id, source_type (owned_url/upload/manual/mls), source_url, street_address, city, state, zip, price, beds, baths, sqft, year_built, price_per_sqft, hoa, mls_no, parking, description, features[], field_provenance jsonb, rights_confirmed_at | The one card HANDOFF describes; MLS later fills the same row |
| asset | id, company_id, listing_id, kind (photo/logo/headshot/floorplan/panorama/capture_frame/video/pdf/spz), storage_key, width, height, bytes, exif jsonb, checks jsonb, label, created_at | Originals kept |
| **brochure** | id, listing_id, brand_kit_id, status (draft/live/archived/sold), layout (portrait/wide/cinematic), flags jsonb (section 10), page_count, street_address, price, url, slug, published_at | `brochure.street_address/price/url` kept; no page cap |
| chapter | id, brochure_id, idx, title | |
| page | id, brochure_id, chapter_id, idx, template, data jsonb, photo_asset_ids[] | Spreads count as 2 pages (pricing) |
| render | id, brochure_id, kind (flipbook/pdf_wide/pdf_portrait/social_1x1/4x5/9x16/qr), status, storage_key, quality (print/screen), started_at, finished_at, error | Re-render counter |
| draft | id, cookie_hash, data jsonb, expires_at, claimed_by_agent_id | Anonymous intake [PROPOSED] |
| **share** | id, brochure_id, channel (email/link/qr/embed/social), to_email, created_by, created_at, provider_message_id | Save then send |
| **lead** | id, brochure_id, kind (info/showing/pdf_gate), name, email, phone, message, requested_time, page_idx, status, created_at | `lead.email` kept |
| view_event | id, brochure_id, session_id, type (book_open/page_view/chapter_view/time_on_page/feature_used/share/pdf_download/lead_submit), page_idx, ms, device, source, at | Aggregate nightly |
| addon_job | id, brochure_id, kind (pano360/walk3d), space_name, provider (atlas/oss), stage (checks/draft/refined/lod/fallback), status, frames, cost_usd, output_asset_id, error | |
| wallet_ledger | id, company_id, delta_credits, reason, ref_type, ref_id, at | Balance = sum; idempotency key |
| payment | id, company_id, stripe_ref, amount_usd, credits, status | |
| subscription | id, company_id, stripe_sub_id, plan, status, renews_at | Only if paid plans are added (open question) |
| notification | id, company_id, agent_id, event_key, title, body, link, read_at, channels_sent[] | Feeds screen 20 |
| email_quota | day, sent, deferred | Enforces the ~90/day Resend cap |

---

## 6. Routes and API

Follow the repo pattern: **route in `src/app`, work in `src/lib`** (`flip-link.ts` is the example).

| Method + path | Purpose | Status |
| --- | --- | --- |
| POST `/api/flipbook` | Mint slug | EXISTS (require owner session) |
| GET `/b/[slug]` | Serve book | EXISTS (switch to data-driven template) |
| POST `/api/brochure-send` | Locked email | EXISTS **only in the review copy, not on GitHub**; commit first, wire in Phase 8 |
| POST `/api/request-brochure` | /all request form (becomes `/any-brand`) | EXISTS (remove hard-coded fallback recipient; rate-limit) |
| POST `/api/drafts` | Create anonymous draft from URL or upload | NEW |
| POST `/api/drafts/[id]/import` · GET same | Start / poll import job | NEW |
| POST `/api/uploads` | Signed upload URL | NEW |
| PATCH `/api/drafts/[id]` | Save step data (facts, chapters, brand, style, add-ons) | NEW |
| POST `/api/drafts/[id]/preview` | Render preview | NEW |
| POST `/api/drafts/[id]/claim` | Attach draft to signed-in agent | NEW |
| POST `/api/checkout` · POST `/api/webhooks/stripe` | Credits purchase, ledger grant | NEW |
| POST `/api/brochures/[id]/publish` | Debit credits, mint slug, render jobs | NEW |
| POST `/api/brochures/[id]/rerender` | Re-render after edit | NEW |
| POST `/api/leads` | Viewer lead form (rate-limited) | NEW |
| POST `/api/events` | Viewer analytics beacon | NEW |
| POST `/api/addons/3d` · GET `/api/addons/[jobId]` | 3D job create/status | NEW |
| POST `/api/webhooks/atlas` | Atlas job callback (if offered; else poll) | NEW |
| GET `/print/[id]` | Print layout for headless PDF | NEW |

---

## 7. Background services and integrations

**None of the NEW rows below exist in the repo today.** Auth, database, storage and rate-limit providers are proposals that match Michael's Prefabricated.co stack; he picks them before Phase 6.

| Need | Recommendation | Repo status |
| --- | --- | --- |
| Hosting / deploy | Vercel from GitHub `main` | EXISTS |
| Auth | Clerk (used in Michael's Prefabricated.co repo) or Auth.js; Google + email code | NEW (HANDOFF: not until in scope) |
| Database | Neon Postgres (Prefabricated.co stack) | NEW |
| File storage | Vercel Blob (originals, renders, SPZ) | NEW |
| Rate limits, job status | Upstash Redis | NEW |
| Link import | Firecrawl scrape with JSON schema on **one owned page** (paid call; Hobby $16/mo annual for 5,000 credits per earlier research) + blocklist | NEW |
| Field mapping / copy | LLM behind one interface; never invents facts; provenance per field | NEW |
| Image processing + checks | sharp (resize, AVIF/WebP tiers, EXIF), blur (variance of Laplacian), exposure histogram, pHash duplicates | NEW |
| Flipbook render | Data-driven template from `story.js`/lake-3d.html engine + playground toggles | PROTOTYPE |
| PDF render | puppeteer-core + @sparticuz/chromium (Prefabricated.co stack), Letter, print backgrounds, any page count | NEW |
| Jobs / queue | Vercel Queues/Workflows or Inngest; each render step retries independently | NEW |
| Payments | Stripe Checkout/Payment Element for packs + auto-refill; subscriptions only if plans added | NEW (demo wallet EXISTS) |
| Transactional email | Resend (`request-brochure` already calls its API) with a quota guard | PARTIAL |
| Lead capture | `/api/leads` + honeypot + rate limit + instant agent alert | NEW (demo form EXISTS) |
| Analytics | First-party beacon into view_event + Vercel Analytics for site | NEW |
| QR / share | `public/assets/qr.js` (exists) server-side PNG/SVG; social crops via sharp | PARTIAL |
| 3D worker | Atlas v2 (images2PosedRGBD 1–64 frames, posedImages2Splats; draft ≈ $0.50, refined ≈ $5, ~15–21 min for ≤ 32 views per docs) or OSS on on-demand GPU (RunPod/Modal, est. $0.30–0.90 a scan); SPZ → Spark LoD; MP4 fallback | NEW |
| Notifications | notification table + toast + email (+ optional push/SMS later) | NEW |

**Resend constraint:** Michael's Resend sending is capped at about **90 emails a day**. Track sends in `email_quota`; priority order: verification codes > lead alerts > receipts (or let Stripe send receipts) > 3D ready > follow-ups > open alerts (default off; batch into the weekly digest). Overflow is deferred to the next day and shown in Settings.

---

## 8. Notification and event catalog

- Full catalog: `events.csv` / `events.json`; interactive: `mindmap.html` (filter by channel, click a node, type into empty slots, "Download my edits").
- **61 flow nodes, 267 event slots: 87 proposed, 180 blank.** Channels: Email, In-app toast/alert, Modal/popup, Push/SMS (optional), System/background job, Analytics event. Blank slots are pre-created for every user-facing channel (email, toast, modal, push) a step doesn't already have, for Michael to fill or mark "none".
- Key proposed events: Welcome email · Verification code · Import complete/failed toasts · "Some photos will print soft" modal · Published email · Locked brochure email to client · Lead captured → agent email + toast + lead auto-reply · Showing requested email (SMS optional) · Follow-ups day 1/3/7/14 · 3D draft ready toast · 3D ready email · Re-shoot email · Weekly digest · Low balance / zero balance · Team invite · Data deletion.

---

## 9. Credits and plans in the flow
- Credit prices unchanged (section 2). Free: 200 credits a month, full features (15 Dec). Pay as you go: packs.
- Charge at publish: import + pages × 15 + PDF + add-ons; hosting 1 credit a day while live; leads 10; auto-replies/follow-ups 1 each; extra views 6 per 100 past 300 a month.
- 3D Walk: proposed $49–99 per listing; our cost ≈ $5–5.50 per space on Atlas. Whether it stays paid, and what else separates Free from paid, is open (section 12).

---

## 10. Premium toggle feature flags

Stored per brochure in `brochure.flags`; available on **every plan including Free** (15 Dec). URL params match the playground so QA can reproduce.

| Flag | Playground param | Default (proposed) | Notes |
| --- | --- | --- | --- |
| theater | `theater=1` | **on** (standard) | Fullscreen API, idle-fading controls |
| interactive_links | n/a (new) | **on** (standard) | Tap-to-call/email/map/request boxes from template |
| wide | `wide=1` | off (agent's choice) | 1056×816 pages; PDF matches |
| chapters | `chapters=1` | on when ≥ 3 chapters | Contents page, chapter cards (count as pages), ribbon, menu |
| reading_light | `light=1` | off | Lamp follows cursor; centred on touch |
| drag_turn | `drag=1` | off | Pointer-driven angle + spring; no curl |
| photo_motion | `motion=1` | off | Transform-only; respects reduced motion |
| matching_pdf | `pdf=1` | on | Same story/layout as flipbook |
| curl, photo_depth | n/a | not offered | Curl conflicts with the brochure-3d rule; depth needs Michael's call |
| explore_3d | n/a | off | Per listing, when a walk job is ready |

---

## 11. Phased build plan for Cursor (replaces the earlier 4-phase estimate)

Prepared 15 Dec 2026 against `malcogg/foliostead` `origin/main` **`4506ad3`**. The per-screen mapping (existing file, action, target route, components, data) is in `docs/MIGRATION_MAP.md`. This section is the order of work, the acceptance bar, and the prompts.

### 11.0 How every phase works
- **One phase = one branch = one PR into `main`.** Branch name `phase-N-short-name`, cut from the latest `main`. Never push to `main` (it deploys www.foliostead.app). Michael reviews the Vercel preview and merges.
- **Plan first.** Cursor replies with a short plan and waits for Michael's OK before writing code.
- **Gate on every PR:** `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:e2e` (Playwright click test + interaction tests) all green. From Phase 0 on, CI runs the same on every PR.
- **Pixel-perfect to the mockups, in TSX** (see "Non-negotiable" at the top and 11.3). Every PR includes a screenshot-diff report.
- **TypeScript and React only.** No new `.html` files, no inline `<script>`, no CDN scripts. Server components by default; a `"use client"` file is a small leaf (a form, a popover, the viewer engine). Heavy client code (viewer engine, editor) is loaded with `next/dynamic` so it is its own chunk.
- **Performance targets (est., verify in the PR):** marketing routes ≤ 100 kB first-load JS (gzip); app routes ≤ 150 kB; editor and viewer chunks load only on their routes; mobile Lighthouse LCP ≤ 2.5 s and CLS < 0.1 on `/`, `/pricing`, `/app/brochures`; fonts through `next/font`; every photo through `next/image` with width and height; no third-party script on marketing pages. If `next build` does not print per-route JS sizes, add `@next/bundle-analyzer` in Phase 0.
- **Next 16 specifics:** `cacheComponents` is on. Read `node_modules/next/dist/docs/` before touching routing, caching or middleware (Next 16 uses `proxy.ts`, not `middleware.ts`). Dynamic params are a Promise. Do not add `export const dynamic`. Anything that reads cookies, headers or the database goes inside `<Suspense>` with a skeleton, so the shell prerenders.
- **Demo honesty until Phase 6:** screens run on typed fixtures in `src/lib/demo/`, show a small "Demo · sample data" pill, and never say saved, sent or charged (AGENTS.md rule).
- **Protected facts (do not change unasked):** brochure facts, `P` / `PACKS` values, `/b/` slug rules (random, unknown = 404), Active Life and Harbor & Pine sample kits, 7R stays archived, no Zillow/Realtor/Redfin/Homes.com import, no floor plan drawn from photos, no AI-generated property imagery. Never read `.env*`.
- **Approved flipbook design is the anchor.** The viewer is ported, not redesigned. `/workspace/flipbook-playground` (copied to `docs/design/flipbook-playground/` in Phase 0) is the reference.

### 11.1 Phase list

1. **Phase 0 · Foundation:** rules amended, design tokens, shared UI kit, folder structure, GitHub Actions CI, Playwright dead-click crawler.
2. **Phase 1 · Public pricing and small pages:** `src/lib/pricing.ts`, `/pricing` (replaces `pricing.html` and `pricing-tool.html`), `/capture-guide`, `/agents`, page-cap copy fixed on the live static pages.
3. **Phase 2a · Dashboard shell:** `AppShell` + collapsible sidebar, `/app/brochures` (12, 12e), `/app/brand` (16), `/app/billing` (18) on fixtures.
4. **Phase 2b · Leads and settings, retire the static dashboard:** `/app/leads` with Showings and Follow-ups (14), `/app/settings` with API/MCP (19); delete `dashboard.html`, `dashboard/`, `v2/`, tour; redirect `/dashboard`.
5. **Phase 3 · New dashboard areas:** `/app/analytics` (15), `/app/addons` (17), `/app/notifications` (20) on fixtures.
6. **Phase 4 · Flipbook viewer:** typed port of the approved playground (all 7 toggles) as `FlipbookViewer` at an internal `/view/[bookId]`, pixel-diffed against `:4190`.
7. **Phase 5 · Editor:** `/app/brochures/[id]/edit` (13): split viewport, inline text editing, format bar, photo popover, icon rail.
8. **Phase 6 · Backend foundation (needs Michael's decisions):** auth (09), database, storage, rate limits, wallet ledger, `proxy.ts` gate on `/app`.
9. **Phase 7 · Intake wired:** `/new` and `/new/[draftId]/…` steps 01–08: drafts, owned-page import, uploads and photo checks, facts, chapters, branding, style, add-ons UI, preview.
10. **Phase 8 · Checkout, publish, PDF:** Stripe packs and ledger (10, 10e), publish and share (11), print route and PDF render, `/b/[slug]` serves the new viewer, `brochure-send` wired.
11. **Phase 9 · Real data in the dashboard:** fixtures out; leads, events, analytics, notifications, email quota guard, follow-ups.
12. **Phase 10 · Homepage and any-brand:** `/` ported 1:1 from today's live homepage with only the hero link input added, `/any-brand`; Tailwind CDN gone.
13. **Phase 11 · 360° and 3D walk add-on:** Atlas worker from real captures, Explore page inside the flipbook, real job screens.
14. **Phase 12 · Cleanup and profile pages:** `/alp`, `/sf` ported verbatim; legacy pages retired; CI guard that no `public/**/*.html` exists.

Dependencies: 0 → 1 → 2a → 2b → 3. 4 needs 0 only and can run in parallel with 2–3. 5 needs 4. 6 needs Michael's decisions. 7 needs 4 and 6. 8 needs 6, 7 and the unpushed `brochure-send` committed. 9 needs 6 and 8. 10 needs 7. 11 needs 8. 12 is last.

### 11.2 Prompt preamble (put this at the top of every phase prompt)

```
Repo: malcogg/foliostead (Next 16.5.1 App Router, React 19.3.1, Tailwind 4.3.3, TypeScript, npm).
Work on a new branch off the latest main, named as given below. Open a PR into main. Never push to main.
Before anything else read AGENTS.md, docs/HANDOFF.md, docs/CURSOR_HANDOFF.md (section 1 rules and section 11 for this phase) and docs/MIGRATION_MAP.md, plus the Next docs in node_modules/next/dist/docs for any API you use.
Reply with a short plan (files, components, risks) and wait for my OK before writing code.
NON-NEGOTIABLE: match the mockups in docs/mockups/screens and the baselines in e2e/visual/baselines pixel for pixel at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. Never HTML files, rewrites to HTML, dangerouslySetInnerHTML of page markup, iframes of mockups, wholesale copy-pasted mockup HTML/CSS, or the Tailwind CDN. See the top of docs/CURSOR_HANDOFF.md.
Rules: TypeScript and React only, no new .html files, no inline scripts, no CDN scripts. Server components by default, small "use client" leaves, heavy client code behind next/dynamic. Icon buttons need a tooltip and aria-label. No dead clicks. Minimal text. Never read or print .env files. Do not change protected facts, prices or the approved flipbook design.
When done run npm run lint, npm run typecheck, npm run build and npm run test:e2e, and paste the results in the PR description, including the visual-diff report (route, viewport, diff ratio, and any masks with reasons) at 1440 and 390 wide.
```

### 11.3 Visual-regression gate (required for merge)

**What it does.** For every route a phase ports, Playwright renders the production page and compares it with the matching mockup screenshot at **both viewports**. The PR cannot merge if any comparison fails.

- **Tool:** Playwright `expect(page).toHaveScreenshot()` (pixelmatch under the hood) in `e2e/visual/visual.spec.ts`, with `snapshotPathTemplate: "e2e/visual/baselines/{arg}{ext}"` so the committed baselines are the mockup shots themselves. `fullPage: true`, `animations: "disabled"`, `caret: "hide"`, fonts loaded before capture, a fixed clock and fixed demo data.
- **Viewports (two Playwright projects):** desktop **1440×900, device scale 1**; mobile **390×844, device scale 2** (the shots were taken that way: desktop PNGs are 1440 wide, mobile PNGs 780 wide).
- **Baselines:** copy `shots/<screen>-desktop.png` and `<screen>-mobile.png` **unchanged** into `e2e/visual/baselines/` and rename to the test's name (for example `00c-pricing-desktop.png`). Only 4 screens (01, 08, 11, 12) have a mobile shot today; **Phase 0 generates the missing 390-wide shots for every other screen** from the mockups with `scripts/shots.py` (set the mobile flag for all screens) so every route has both. Named states (01e, 04e, 10e, 12e, Showings tab, sidebar collapsed/expanded, editor popovers) have their own baselines and are reached by `?state=` and `?tab=` in demo mode only.
- **Threshold (documented, do not loosen):** `maxDiffPixelRatio: 0.01` (at most **1 %** of pixels may differ) with Playwright's default per-pixel colour `threshold: 0.2` (absorbs anti-aliasing). `maxDiffPixels` is not used, and no per-test override is allowed without Michael's written OK in the PR. **Page height must match**: a different full-page height is a failure, not a diff to tolerate.
- **Platform:** baselines are taken from Chromium on Linux, the same as CI. If Michael's local Mac renders differently, run the gate through CI or the Playwright Docker image; never regenerate a baseline on a Mac.
- **Never "update snapshots" to go green.** Baselines change only when the **mockups** change (and Michael approves). `.github/CODEOWNERS` makes Michael the required reviewer for `e2e/visual/baselines/**`, `e2e/visual/masks.ts` and `playwright.config.ts`.

**Intentional differences (real data versus sample data).** Until Phase 6 the pages run on fixtures equal to the mockup's sample data, so they must match without masks. Once real data arrives (Phase 9) or a value is inherently dynamic (a date, a live counter, a user photo), use a **mask**, never a looser threshold:
1. Add the element to `e2e/visual/masks.ts` as `{ route, selector, reason }` (Playwright `mask` paints it over before comparing).
2. List every mask, with its reason, in the PR's visual-diff report.
3. **Michael approves each new mask** in the PR. Masks cover small regions only; a mask over more than ~10 % of the page needs a fresh baseline approved by Michael instead.
4. A design change (not data) means updating the mockup first, regenerating the shot, then the baseline, in a separate approved PR.

**Pages with no mockup** (`/any-brand`, `/alp`, `/sf`, `/agents`, any retired-and-ported page): the baseline is a screenshot of the **current live static page**, captured in the PR's first commit before the HTML is deleted, at both viewports, with the same threshold. These ports must look identical to today.

**The flipbook viewer (Phase 4)** keeps its own, stricter comparison against the running playground (`localhost:4190` screenshots, toggle matrix); it is not compared with the dashboard-style baselines.

**Other merge-blocking checks (same CI workflow)**
- **Dead-click crawler** (Phase 0, `e2e/click-crawl.spec.ts`): 0 dead clicks, 0 console errors, 0 4xx/5xx on every route in `e2e/routes.ts` at both viewports.
- **No-HTML check** (`scripts/check-no-html.mjs`, run as `npm run check:html` in CI): fails if (a) any `public/**/*.html` file is not listed in `e2e/legacy-html-allowlist.json` (the list only shrinks; it is empty after Phase 12); (b) any file named in `e2e/ported-routes.json` (route → legacy file) still exists once its route has a `page.tsx`; (c) any `next.config.ts` rewrite or redirect destination ends in `.html` for a ported route; (d) `src/` contains `cdn.tailwindcss.com`, `<iframe` or an import from `docs/mockups`. ESLint (`no-restricted-syntax`) bans `dangerouslySetInnerHTML` except one JSON-LD helper.
- **Route coverage** (`e2e/route-coverage.spec.ts`): every `page.tsx` must be in `e2e/routes.ts` **and** have visual baselines (or be in an explicit, reasoned exclude list), so a new route cannot skip the gate.
- **Branch protection (Michael sets it in GitHub):** require the CI jobs `lint`, `typecheck`, `build`, `e2e-click`, `visual` and `no-html`, require review from Michael, no direct push to `main`.

**Visual-diff report (paste into every PR description)**

| Route | Viewport | Diff ratio | Result | Masks (reason) |
| --- | --- | --- | --- | --- |
| `/pricing` | 1440 | 0.0021 | pass | none |

Attach the Playwright HTML report as a CI artifact and link it.

### Phase 0 · Foundation (branch `phase-0-foundation`, est. 3–4 days)
**Scope**
- Amend `AGENTS.md` and `docs/HANDOFF.md` (Michael's 15 Dec decisions): public pages are TSX, not HTML; a database, auth provider, Stripe, Firecrawl and a test framework are now in scope **as phases reach them**; feature component folders and one shared UI kit are allowed; remove the "1 to 20 pages / Free capped at 10" rule from HANDOFF.md and `.cursor/skills/brochure-pdf/SKILL.md` ("any length; do not pad"). Keep every other rule.
- **Design tokens** in `src/app/globals.css` `@theme`: keep `--color-background/foreground/muted/line/accent` (paper `#F6F5F1`, ink `#0C0D0F`, accent `#FF5A1F`); add panel, brochure palette (paper `#FBFAF7`, navy `#101B3A`, gold `#B08D4C`), radii, shadows, type scale. Port `assets/app.css` tokens from the mockups. Fonts through `next/font` per Michael's open question 9.
- **Shared UI kit** in `src/components/ui/`: `Sidebar` (collapsible, icons-only when collapsed, state in `localStorage` key `fs-side`, mobile off-canvas drawer, tooltips on the right when collapsed), `IconButton` (34 px hit area, `title` + tooltip + `aria-label`, tooltip on hover and keyboard focus), `Tooltip`, `InfoPopover` (hover/focus shows, click pins, Esc closes), `Popover`, `Dialog`, `Toast` (provider + `useToast`), `Tabs` (URL-synced via `?tab=`), `Pill`, `Switch`, `EmptyState`, `DataTable`, `Skeleton`. Radix primitives for Tooltip, Popover, Dialog, Tabs, Switch; `lucide-react` icons; `clsx` + `tailwind-merge` + `class-variance-authority`.
- **Folder structure** (route groups do not change URLs):
  `src/app/(marketing)/` · `src/app/(intake)/new/` · `src/app/(app)/app/` · `src/app/(viewer)/` · `src/app/(auth)/` · `src/app/(dev)/kit/` (gallery, `notFound()` in production) · `src/components/ui/` · `src/components/{marketing,intake,app,editor,viewer}/` · `src/lib/` (one file per domain: `pricing.ts`, `flip-link.ts`, `book/`, `demo/`) · `e2e/` · `docs/mockups/` (reference copy of `screens/`, `assets/app.css`, `docs/`, `events.json`; no shots, PDFs or photos) · `docs/design/flipbook-playground/` (playground.js, playground.css, story.js, viewer css; read-only reference).
- **Root layouts:** nested layouts for `(marketing)`, `(app)`, `(intake)`; `src/app/layout.tsx` stays minimal. Do **not** remove any `next.config.ts` rewrite yet.
- **AGENTS.md amendment:** paste the "Pixel-perfect TSX" text from the top of this doc verbatim.
- **Visual-regression gate** (11.3): `e2e/visual/visual.spec.ts`, `masks.ts`, `baselines/` (mockup shots, plus newly generated 390-wide shots for every screen), `playwright.config.ts` with the two projects and `snapshotPathTemplate`, `.github/CODEOWNERS`. The kit gallery (`/kit`) gets a baseline of its own. Check the repo size impact of the PNGs (est. 10–15 MB; use Git LFS if Michael prefers).
- **No-HTML check:** `scripts/check-no-html.mjs`, `e2e/ported-routes.json`, `e2e/legacy-html-allowlist.json` (starts with every current `public/**/*.html` file, then shrinks), the ESLint rule, and `npm run check:html` in CI.
- **CI:** `.github/workflows/ci.yml` (jobs `lint`, `typecheck`, `build`, `e2e-click`, `visual`, `no-html`) on pull_request and push to main: Node 20, `npm ci`, lint, `tsc --noEmit` (new `typecheck` script), build, Playwright chromium install, `npm run test:e2e`. Michael sets the checks as required in GitHub branch protection.
- **Click test (CI):** `e2e/click-crawl.spec.ts` is a TypeScript port of `scripts/qa_clicks.py`. It loads each route in `e2e/routes.ts`, clicks every `a[href]`, `button`, `[role=tab]`, toggle, chip and option, and fails on a **dead click** = no URL change, no new tab or download, no DOM mutation (MutationObserver), no toast (`data-testid="toast"`); also fails on any console error, page error, or 4xx/5xx for document, script, style or image. Two Playwright projects: 1440×900 and 390×844. `e2e/allowlist.json` (each entry needs a reason) starts empty. `e2e/route-coverage.spec.ts` fails if a `page.tsx` exists that is not in `e2e/routes.ts` or the explicit exclude list, so every new route is click-tested.
- **Smoke test:** `/`, `/pricing.html`, `/dashboard`, `/alp`, `/b/not-a-slug` (404) still work after the PR.
- New dev dependencies (Michael to OK): `@playwright/test`, `vitest`, `lucide-react`, `@radix-ui/react-{tooltip,popover,dialog,tabs,switch}`, `clsx`, `tailwind-merge`, `class-variance-authority`.

**Files:** create `.github/workflows/ci.yml`, `e2e/*`, `playwright.config.ts`, `vitest.config.ts`, `src/components/ui/*`, `src/app/(dev)/kit/page.tsx`, `docs/mockups/*`, `docs/design/*`; change `AGENTS.md`, `docs/HANDOFF.md`, `.cursor/skills/brochure-pdf/SKILL.md`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json` (scripts `typecheck`, `test:e2e`, `test:unit`), `package-lock.json`.

**Acceptance criteria**
1. No existing URL changes behaviour; no `public/` file is touched.
2. `/kit` shows every UI-kit component with tooltips, collapsible sidebar (persists across reload), toast, tabs, popovers.
3. Click test runs on `/kit` at both viewports with 0 dead clicks and 0 console errors, and **fails** when a deliberately dead button is added (prove it once in the PR, then remove it).
4. CI green on the PR; a second PR that adds a dead button goes red.
5. AGENTS.md and HANDOFF.md no longer contradict this plan, and AGENTS.md carries the pixel-perfect TSX text.
6. The visual job passes on `/kit` at both viewports, **fails** when a kit component is nudged by a few pixels (prove once, then revert), and the no-HTML job fails when a ported route's `.html` is left behind (prove once).
7. Mobile baselines exist for all 27 screens.

**Test checklist:** lint · typecheck · build · e2e (kit, smoke, route-coverage) · keyboard: Tab reaches every icon button and shows its tooltip · Esc closes popovers · reduced-motion respected · sidebar state persists · 390 px drawer opens and closes.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-0-foundation.
Do Phase 0 of docs/CURSOR_HANDOFF.md section 11: amend AGENTS.md and docs/HANDOFF.md as listed; add design tokens to globals.css; build the shared UI kit in src/components/ui (Sidebar, IconButton, Tooltip, InfoPopover, Popover, Dialog, Toast, Tabs, Pill, Switch, EmptyState, DataTable, Skeleton) with Radix primitives and lucide-react; create the folder structure and route groups; add a /kit gallery that 404s in production; add GitHub Actions CI; add the Playwright dead-click crawler (port of docs/mockups/scripts/qa_clicks.py in the Foliostead mockups, rules in section 1 UI rules 5 and 6), the route-coverage test and a smoke test of existing URLs. Do not remove any rewrite and do not touch public/. Ask me before adding dependencies.
```

### Phase 1 · Public pricing and small pages (branch `phase-1-public-pricing`, est. 3–4 days)
**Scope**
- `src/lib/pricing.ts`: move `P`, `PACKS`, `creditsFor` and the plan definitions from `public/dashboard/v2.js` **verbatim and typed**. `P` = `discover:9, import:16, page:15, premium:5, d3:40, nearby:66, copyBasic:10, copyPrem:40, rerender:25, pdf:25, hostMonth:30, lead:10, email:1, insights:10, domain:300, badge:10`. Packs $10→1,000 · $20→2,100 · $50→5,500 · $100→11,500 · $250→30,000. 1 credit = 1 cent. Free plan without page cap and without locked features (15 Dec). Unit test (vitest) asserts these exact values. Do not edit `v2.js` (it is deleted in Phase 2b).
- `/pricing` (`src/app/(marketing)/pricing/page.tsx`) from mockup 00c plus the quote calculator and price sheet from `pricing-tool.html` as a `#quote` section. Server-rendered; the calculator is one small client component. Free card: 200 credits a month, full features, any length.
- `/capture-guide` (00b) and `/agents` (from `agents.html`, honest about `/mcp` not answering). Shared `MarketingNav` and `Footer` in `src/components/marketing/`.
- `next.config.ts`: `redirects()` 308 for `/pricing.html`, `/pricing-tool.html`, `/agents.html`. Delete `pricing.html`, `pricing-tool.html`, `agents.html`.
- Copy-only fix on the pages that stay static for now: remove "up to 20 pages" / "Free is capped at 10" strings in `index-mosaic.html` and `dashboard.html` (search the strings; one-line edits), so the live site stops contradicting the no-cap decision. Keep "Per page" pricing.

**Acceptance:** every price on `/pricing` equals the old page; no "20 pages" or "10 pages" cap text anywhere on `/pricing`; the old URLs 308 to the new; no `cdn.tailwindcss.com` on these pages; matches mockup 00c and 00b at 1440 and 390; click test covers all three routes.
**Test checklist:** unit price test · e2e crawl `/pricing`, `/capture-guide`, `/agents` · redirect test (3 URLs) · quote calculator: 10-page example matches the old $2.05 / $2.81 / $4.01 cards · Lighthouse mobile ≥ 95 performance (est.) · no layout shift.

**Visual gate:** Baselines: 00c (and the quote section), 00b, and `/agents` (live-page screenshot) at both viewports.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-1-public-pricing.
Do Phase 1: create src/lib/pricing.ts by moving P, PACKS, creditsFor and plans verbatim from public/dashboard/v2.js (values must not change; add a vitest that pins them), build /pricing (with the quote calculator from public/pricing-tool.html), /capture-guide and /agents in TSX from the mockups 00c and 00b and the existing agents page, add 308 redirects for the old .html URLs and delete those three static files, and remove the 10/20-page cap copy from index-mosaic.html and dashboard.html (copy-only edits). Do not touch public/dashboard/v2.js.
```

### Phase 2a · Dashboard shell (branch `phase-2a-dashboard-shell`, est. 4–5 days)
**Scope**
- `src/app/(app)/app/layout.tsx` with `AppShell`: top bar, `Sidebar` (kit) with items Brochures, Brand kit, Billing (a New brochure item is added in Phase 7 when `/new` exists). Items for unbuilt routes are **not rendered** (a `nav.ts` config has a `ready` flag), so there are no dead clicks. Wallet pill, account chip, notification bell appear when their routes exist.
- `/app` redirects to `/app/brochures`. `/app/*` is `noindex`.
- `/app/brochures` (12, 12e): cards and table, status pills, search, empty state, row icon actions (Edit → `/app/brochures/[id]/edit` is hidden until Phase 5; Share, Stats, Preview likewise hidden until they exist).
- `/app/brand` (16) with `BrandKitEditor` (shared with 05). Colours apply for this visit only and say so (honest demo).
- `/app/billing` (18): balance, plan, ledger, usage bars from `src/lib/pricing.ts` + fixtures; "Add credits" opens a demo sheet that charges nothing and says so.
- Fixtures in `src/lib/demo/` (Matthew Pfohl, 220 Lake Shore DR #1008 facts only). "Demo · sample data" pill on every page.
- Do **not** touch `/dashboard` yet; both dashboards live until 2b.

**Acceptance:** matches mockups 12, 12e, 16, 18 at 1440 and 390; sidebar collapses to icons, remembers its state, drawer on mobile; every sidebar item and row action navigates or toasts; no `v2.js` import; first-load JS within budget; `/app/brochures` prerenders its shell.
**Test checklist:** e2e crawl on `/app/brochures`, `/app/brand`, `/app/billing` (empty-state variant via `?state=empty` in demo only) · interaction: sidebar collapse persists across routes and reload · search filters rows · tooltips on focus · mobile drawer · a11y: landmarks and focus order.

**Visual gate:** Baselines: 12, 12e, 16, 18 at both viewports; sidebar expanded and collapsed shots.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-2a-dashboard-shell.
Do Phase 2a: AppShell + collapsible icon sidebar under src/app/(app)/app, and the routes /app/brochures (mockups 12 and 12e), /app/brand (16) and /app/billing (18) in TSX using the Phase 0 UI kit and src/lib/pricing.ts. Use typed fixtures in src/lib/demo with a "Demo · sample data" pill; nothing may claim saved, sent or charged. Sidebar items for routes that do not exist yet are not rendered. Leave /dashboard and its static files alone.
```

### Phase 2b · Leads, settings, retire the static dashboard (branch `phase-2b-leads-settings`, est. 3–4 days)
**Scope**
- `/app/leads` with `?tab=` all, new, showings, follow-ups (14): table, detail with suggested reply (answers only from listing facts), timeline, icon actions, CSV export from fixtures. Sidebar items **Showings** (`?tab=showings`) and **Automations** (`?tab=follow-ups`) highlight correctly.
- `/app/settings` with `?tab=` workspace, team, notifications, api (19). API/MCP tab stays honest: `https://foliostead.app/mcp` does not answer and no keys are issued (copy from the old `#keys` pane and `agents.html`).
- Retire: delete `public/dashboard.html`, `public/dashboard/`, `public/v2/`, `public/assets/guide.js`, `guide.css`; remove the `/dashboard` and `/guide` rewrites; add 308 `/dashboard`, `/guide`, `/dashboard.html` → `/app/brochures`. Remove `guide.js` and `v2.js` script tags from the pages that still load them (`index-mosaic.html`). Michael confirms the tour is retired.

**Acceptance:** all 10 old dashboard views have a home (overview→brochures, listings→`/new` later, brochures, leads, showings, auto→follow-ups, brand, wallet+usage→billing, keys→settings API); no 404 from any old link; the homepage still works with `guide.js` removed.
**Test checklist:** e2e crawl for leads and settings at both viewports · tab deep links `/app/leads?tab=showings` select the tab and highlight the sidebar · old-URL redirects · homepage console clean · CSV export downloads (download counts as a live click).

**Visual gate:** Baselines: 14 (all four tabs), 19 (four tabs) at both viewports.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-2b-leads-settings.
Do Phase 2b: /app/leads with tabs All, New, Showings, Follow-ups (mockup 14) and /app/settings with tabs Workspace, Team, Notifications, API (mockup 19), on fixtures. Then delete public/dashboard.html, public/dashboard/, public/v2/ and the guided tour files, remove their rewrites and script tags, and add 308 redirects from /dashboard, /guide and /dashboard.html to /app/brochures. Check that index-mosaic.html still loads with no console errors.
```

### Phase 3 · New dashboard areas (branch `phase-3-analytics-addons-notifications`, est. 3–4 days)
**Scope:** `/app/analytics` (15; stat cards, SVG charts rendered on the server, chapter drop-off, sources, devices, features used), `/app/addons` (17; job table, pipeline, actions; 3D is optional and never the lead), `/app/notifications` (20; tabs All, Leads, 3D, Billing, Views; mark read). Fixtures only, labelled. Sidebar items appear. No chart library.
**Acceptance:** matches mockups 15, 17, 20; charts have text alternatives; nothing claims real data.
**Test checklist:** crawl at both viewports · mark-read changes the DOM · notification preferences link opens `/app/settings?tab=notifications` · bundle stays within budget.

**Visual gate:** Baselines: 15, 17, 20 at both viewports.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-3-analytics-addons-notifications.
Do Phase 3: /app/analytics (mockup 15), /app/addons (17) and /app/notifications (20) in TSX on typed fixtures with the Demo pill. Server-render the charts as SVG; no chart library. Add the three sidebar items.
```

### Phase 4 · Flipbook viewer (branch `phase-4-flipbook-viewer`, est. 1–2 weeks)
**Scope**
- Typed port of the approved playground: `src/components/viewer/FlipbookViewer.tsx` (client), `engine.ts` (the leaf engine from `playground.js` and `content/flipbooks/lake-3d.html`), `ViewerChrome`, `ChapterMenu`, `ReadingLight`, `TheaterMode`, `LeadWidget`, CSS copied unchanged from `playground.css`, `foliostead-viewer.css`, `viewer-chrome.css`.
- Keep the Dec 15 flicker fixes: page stacking owned by the engine for every turn path, Ken Burns held until the turn ends, photos decoded ahead, reading light never restyles `<body>` per frame.
- Seven toggles as `brochure.flags` and URL params `wide, theater, light, chapters, drag, motion, pdf, page` (same names as the playground). No curl; drag-to-turn is the pointer-driven angle with spring.
- Data: `src/lib/book/types.ts` (Book, Chapter, Page, Flags) and the 25-page Lake Shore story from `story.js` as typed data. Any page count; mount only the current spread ±2 and lazy-load images; virtualise the thumbnail strip past ~40 pages (est.).
- Internal route `src/app/(viewer)/view/[bookId]/page.tsx` (noindex) for the sample book. **`/b/[slug]` is not changed in this phase.** The viewer chunk is loaded with `next/dynamic` and only on viewer routes.
- Accessibility: ←/→ keys, focus visible, reduced-motion disables Ken Burns and spring.

**Acceptance:** side by side with `localhost:4190` at 1440×900 and 390×844, every toggle combination looks and behaves the same (pixel diff on 8 pages per layout under an agreed threshold; real Safari checked by Michael); flipping 25 pages shows no flicker; DOM node count stays flat past 25 pages; viewer JS is not in any marketing or app route bundle.
**Test checklist:** Playwright screenshots for the toggle matrix (wide, theater, light, chapters, drag, motion) · turn via button, key, swipe, drag, chapter jump · rapid-turn stress test · reduced motion · mobile stack layout.

**Visual gate:** Viewer comparison against the playground (toggle matrix) as described above; no dashboard-style baselines.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-4-flipbook-viewer.
Do Phase 4: port the approved flipbook playground (docs/design/flipbook-playground, and the running reference at localhost:4190 on my Mac) into a typed FlipbookViewer under src/components/viewer, with all seven toggles driven by a Flags type and the same URL params. This is a port, not a redesign: copy the CSS and DOM structure unchanged, keep the flicker fixes. Render it at /view/[bookId] for the Lake Shore sample only. Do not touch /b/[slug]. Compare screenshots against the playground and report diffs.
```

### Phase 5 · Editor (branch `phase-5-editor`, est. 1.5–2 weeks)
**Scope**
- `/app/brochures/[id]/edit` (13) as a `next/dynamic` client chunk: top bar (back, title, Live pill, autosave state, undo/redo, zoom, desktop/phone, preview, share, Publish); vertical page strip (any count, add page); large centred page with **inline editing**; floating format bar on selection (bold, italic, size −/+, align, brand colour, link, Rewrite · 3 cr); photo popover (swap from this listing's photos, crop and reposition with drag and scroll zoom, upload, caption, remove); floating page bar (prev/next, page n of N, layout popover, duplicate, hide, delete); right icon rail (Facts → `03`, Photos, Brand, Style, Add-ons, Analytics, Status). **No left-side form fields.**
- Text engine: **Tiptap (ProseMirror)** on each text slot (proposed; Michael to OK) so undo/redo, marks and links are reliable. Every text slot on every page template is editable, not only page 6 as in the mockup.
- Pages render with the same `PageCanvas` used by the viewer so what is edited is what is shown. Edits go to a typed `Book` in client state and `localStorage` (demo). Autosave pill says "Saved on this device (demo)". Re-render counter shown (first 3 in 30 days free, per pricing).
- Keyboard: ←/→ pages, Esc closes popovers and ends crop. Sidebar starts collapsed here.

**Acceptance:** all 21 interaction checks from `scripts/test_editor.py` ported and passing (format bar, inline typing, italic, photo popover, swap, crop, drag reposition, layout switch, page navigation, phone view, sidebar collapse/expand/persist, Showings and Automations links); no form panel for page content; editor chunk ≤ 200 kB gzip (est.) and absent from other routes.
**Test checklist:** `e2e/interactions/editor.spec.ts` · crawl of the editor route (excluding contenteditable typing, covered by interaction tests) · undo/redo · paste plain text only · IME input sanity · mobile read-only fallback or phone view.

**Visual gate:** Baselines: 13 plus its states (text toolbar, photo popover, layout popover, sidebar collapsed) at both viewports.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-5-editor.
Do Phase 5: build /app/brochures/[id]/edit (mockup 13) with inline editing on the page, a floating format bar, a photo popover, a page strip, a page bar and a right icon rail. Use Tiptap for the text slots and next/dynamic for the whole editor. Reuse the Phase 4 page renderer. No left-side form fields. Port the 21 checks from docs/mockups/scripts/test_editor.py to Playwright in e2e/interactions/editor.spec.ts. Autosave is local and labelled as a demo.
```

### Phase 6 · Backend foundation (branch `phase-6-backend-foundation`, est. 1–2 weeks; **blocked on Michael's decisions**)
**Decisions first (open questions 4, 13–15):** auth provider (proposed Clerk, as in Prefabricated.co), database (proposed Neon Postgres with Drizzle), file storage (proposed Vercel Blob), rate limits (proposed Upstash Redis). None exists in this repo today.
**Scope**
- Auth: sign-up and sign-in routes, screen 09 at `/new/[draftId]/account` (Google + email with a 6-digit code), session helpers in `src/lib/auth.ts`, `proxy.ts` gating `/app/*` and `/new/[draftId]/checkout`. Retire `auth-sheet.js` and its CSS, and remove it from `index-mosaic.html`.
- Database: migrations for company, agent, brand_kit, listing, asset, brochure, chapter, page, render, draft, share, lead, view_event, addon_job, wallet_ledger, payment, notification, email_quota (section 5). Keep the names `brochure.street_address`, `brochure.price`, `brochure.url`, `agent.name`, `lead.email`. Wallet balance = sum of ledger rows with an idempotency key.
- Env: add names to `.env.example` only; secrets live in Vercel. Never read or print `.env.local`.
- Hardening: rate-limit `POST /api/flipbook` and `POST /api/request-brochure`; remove the hard-coded fallback recipient and sender in `request-brochure` (env, fail closed); owner check on minting.
- Replace fixtures with a data layer behind the same TypeScript types (no UI change yet).

**Acceptance:** sign-up, sign-in, sign-out work on the preview; `/app` redirects signed-out users to sign-in with a return URL; migrations run on a per-PR database branch; ledger tests prove no double credit; no secret in the repo or logs.
**Test checklist:** e2e with the provider's test mode · ledger unit tests (idempotency, negative balance refused) · rate-limit test · `proxy.ts` matcher test.

**Visual gate:** Baselines: 09 at both viewports; no other visual change allowed (the gate proves it).

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-6-backend-foundation.
Do not start until I have chosen the auth provider, database, storage and rate-limit service (I will tell you). Then do Phase 6: auth with screen 09, proxy.ts gating, the database schema and migrations from docs/CURSOR_HANDOFF.md section 5, the wallet ledger with idempotency keys, storage helpers, rate limits on /api/flipbook and /api/request-brochure, and removal of the hard-coded fallback recipient. Add only the names to .env.example. Keep the UI unchanged.
```

### Phase 7 · Intake wired, steps 01–08 (branch `phase-7-intake`, est. 2–3 weeks)
**Scope:** `/new` (01 and 01e), `/new/[draftId]/import` (02), `details` (03), `photos` (04, 04e), `branding` (05), `style` (06), `addons` (07 UI), `preview` (08). Anonymous drafts keyed to a signed cookie (7 days, proposed). Import from **one page the customer owns** through Firecrawl (paid call, with a blocklist for zillow.com, realtor.com, redfin.com, homes.com checked first on the server, plus a spend guard) or from uploads. Photo checks with `sharp` (resolution against print need, aspect, blur, exposure, duplicates). Field provenance tags. Blank fields never print; floor-plan page only when a file exists. Rights checkbox required. Home-page hero form posts here (the form itself ships in Phase 10; this phase exposes the endpoint).
**Acceptance:** a pasted owned-page URL reaches the preview with real facts and photos; a blocked URL never reaches Firecrawl; uploads of 60 photos work; steps resume after refresh; no invented facts; 01e and 04e states reachable.
**Test checklist:** blocklist unit test (subdomains, uppercase, redirects) · import mock + one live run on a page Michael owns · upload limits · resume after reload · crawl of every step · abuse test (rate limit).

**Visual gate:** Baselines: 01, 01e, 02, 03, 04, 04e, 05, 06, 07, 08 at both viewports.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-7-intake.
Do Phase 7: the intake flow at /new and /new/[draftId]/{import,details,photos,branding,style,addons,preview} (mockups 01 to 08, 01e, 04e) wired to drafts, uploads and a server-side import from one page the customer owns. Check the blocklist (zillow.com, realtor.com, redfin.com, homes.com) on the server before any paid call. Never invent facts; blank fields stay blank. Ask me before spending on Firecrawl.
```

### Phase 8 · Checkout, publish and PDF (branch `phase-8-publish-pdf`, est. 2–3 weeks)
**Scope:** Stripe Checkout or Payment Element for packs and auto-refill, webhook grants ledger credits (10, 10e); quote math from `src/lib/pricing.ts` (sample 16 + 375 + 25 + 40 = 456 cr, 200 free applied). `POST /api/brochures/[id]/publish` debits credits, mints a slug with the existing HMAC pattern (random, unknown = 404, `FLIP_KINDS` append-only), starts render jobs. `/b/[slug]`: the route handler resolves the slug, serves the legacy HTML for the old kinds, and rewrites to `/view/[bookId]` for new books (verify `NextResponse.rewrite` from a route handler in the Next 16 docs; otherwise use `proxy.ts`). Print route `/print/[id]` and a PDF job (`puppeteer-core` + `@sparticuz/chromium`, Letter, any page count, per-page timeout). Share screen (11) at `/app/brochures/[id]/share`: link, email to client, embed, QR (typed wrapper of `qr.js`), PDFs, social sizes. **Commit `brochure-send` to `main` first** and wire it: "Email sent" only after the share is saved and the provider accepts. Receipts come from Stripe, not Resend, to protect the ~90 emails a day cap (open question 12).
**Acceptance:** a test-mode purchase adds credits once even if the webhook repeats; publishing debits exactly the quote; a 25-page book renders a matching PDF; `/b/[old-slug]` for A1A and Lake Shore still opens; "charged" appears only after Stripe confirms.
**Test checklist:** Stripe test cards (success, decline → 10e) · duplicate webhook · insufficient credits · PDF page count equals flipbook page count · old `/b/` links · email share save-then-send order · crawl of share and checkout.

**Visual gate:** Baselines: 10, 10e, 11 at both viewports.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-8-publish-pdf.
Do Phase 8: Stripe credit purchase with a webhook and ledger (mockups 10 and 10e), publish with credit debit and slug minting, /b/[slug] serving legacy books unchanged and new books through the Phase 4 viewer, the print route and PDF render job, and the share screen (11) with brochure-send wired per .cursor/rules/brochure-send.mdc. Test mode only until I say go live. Do not change prices.
```

### Phase 9 · Real data in the dashboard (branch `phase-9-real-data`, est. 2 weeks)
**Scope:** replace fixtures in 12, 14, 15, 16, 17, 18, 19, 20 with queries; `POST /api/leads` (honeypot, rate limit, instant agent alert), `POST /api/events` beacon and nightly aggregation, notifications feed, follow-ups at day 1, 3, 7, 14, weekly digest, `email_quota` guard (priority: verification > lead alerts > receipts > 3D ready > follow-ups > opens), editor autosave to the database, remove the Demo pills screen by screen only when its data is real.
**Acceptance:** a lead submitted from a live brochure shows in `/app/leads` and sends one alert; analytics counts match raw events; email overflow defers to the next day and shows in Settings.
**Test checklist:** lead form e2e on a published brochure · quota guard unit test · aggregation test · empty and large-data states · crawl.

**Visual gate:** Re-run every dashboard baseline with real data; only masked regions may differ, each approved by Michael.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-9-real-data.
Do Phase 9: swap the typed fixtures for database queries in the dashboard, add POST /api/leads and POST /api/events, notifications, follow-ups, and an email quota guard of 90 emails a day. Remove a Demo pill only on a screen whose data is real. Keep the UI unchanged.
```

### Phase 10 · Homepage and any-brand (branch `phase-10-homepage`, est. 1–1.5 weeks)
**Homepage rule (Michael, 16 Dec 2026):** the homepage stays exactly as it is live today: same sections, order, layout, copy, facts, images and links. The **only** change is a link-paste input added in the hero. `screens/00-homepage.html` is a slimmed-down draft and is **not** a reference for `/`; do not remove, shorten or restyle any homepage content to match it. The one wording fix allowed is the "up to 20 pages" line, which becomes no-cap copy (Michael's no-page-cap decision).

**Scope:** `/` ported 1:1 from `index-mosaic.html` plus the link-paste hero input (client form → `POST /api/drafts`) and "Or upload photos"; sample books via `OpenBookButton` (posts to `/api/flipbook`, never mints in the client); `/any-brand` from `all.html` keeping the `/api/request-brochure` form (and `/all` → `/any-brand` 308). Remove the Tailwind CDN script (the look is rebuilt in Tailwind 4 tokens) and fix the "up to 20 pages" copy; the guided tour follows the Phase 2b decision (Michael to confirm) and nothing else on the page changes; `next/image` for photos; content and facts verbatim (7R stays off). Delete `index-mosaic.html`, `all.html`, `brochure-price.js`, `flip-links.js` and the `/` and `/all` rewrites. The 3D "Photos to Folio" hero is a later add-on and is not part of this PR.
**Acceptance:** side by side with the old homepage there is no visible change except the hero link input and the no-cap wording; mobile Lighthouse performance ≥ 90 (est.; the old page ships a 154 KB HTML and a CDN script); both sample books open.
**Test checklist:** crawl `/` and `/any-brand` · hero form validation and blocklist message · request form (success and failure honest) · OG tags and share image kept · sitemap and canonical.

**Visual gate:** Baselines: `/` against a screenshot of the **current live homepage** taken before the port, at both viewports (the hero input region is the only allowed mask, listed in the PR); never `shots/00-homepage-*`. `/any-brand` against a screenshot of the current live page taken before the port.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-10-homepage.
Do Phase 10: port the homepage 1:1 from public/index-mosaic.html to TSX, keeping every section, layout, copy, fact, image and link exactly as live today. The ONLY change is a link-paste input in the hero that posts to /api/drafts (plus the no-cap wording fix). Do NOT use screens/00-homepage.html; compare / with a screenshot of the current live homepage. Port /any-brand from public/all.html the same way. next/image photos, no CDN script. Remove the old rewrites and files, and add the /all redirect. Keep the sample brochure buttons working through POST /api/flipbook.
```

### Phase 11 · 360° and 3D walk (branch `phase-11-addons-3d`, est. 3–5 weeks)
**Scope:** screen 07 wired and screen 17 real. Upload per space with capture checks from the capture guide; **Atlas v2 only** (Marble API sunsets 8 Jan 2027) for the draft ≈ $0.50 and refined ≈ $5 per space (est.); SPZ output served from storage; the Explore page is a lazy-loaded Spark + three.js page **inside the flipbook** (never the lead); MP4 and QR fallback in the PDF; failure and re-shoot paths. Built only from real captured frames; **no AI-generated property imagery**. The single-photo #122 demo stays internal. Cost guard per job; 3D finishes after publish.
**Acceptance:** a real multi-frame capture produces an Explore page in the flipbook; viewer JS for 3D loads only on that page; a failed job shows the re-shoot path; no job runs without Michael's cost approval.
**Test checklist:** job state machine tests · frame-count and overlap checks · fallback PDF page · mobile performance with the 3D page closed (no extra JS) · crawl of `/app/addons`.

**Visual gate:** Baselines: 07 and 17 states, both viewports; the Explore page is covered by the viewer comparison.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-11-addons-3d.
Do Phase 11: wire add-ons from real captured photos or video only, using World Labs Atlas v2 behind one interface, and show the result as an optional Explore page inside the flipbook with a PDF fallback. Never generate imagery with AI. Lazy-load all 3D code. Ask me before any paid job runs.
```

### Phase 12 · Cleanup and profile pages (branch `phase-12-cleanup`, est. 1 week)
**Scope:** port `/alp`, `/alp/matthew-pfohl`, `/alp/danny-oconnell`, `/sf` to data-driven TSX with **verbatim content** and the same URLs (follow the company-profile and agent-profile skills); retire `classic-home.html`, `whats-new.html` and `public/a/*.html` with 308s (Michael to confirm); convert the six `content/flipbooks/*.html` books to data once they pass the pixel diff, keeping their slugs and `FLIP_KINDS`; delete leftover `public/*.svg` boilerplate if unreferenced; remove every remaining `beforeFiles` rewrite; add a CI test that fails if any `public/**/*.html` exists; update `HANDOFF.md` "Where files live".
**Acceptance:** `public/` contains only images, fonts, PDFs and downloads; every old URL resolves or 308s; Active Life and Harbor & Pine facts unchanged (diff of rendered text).
**Test checklist:** text diff of the four profile pages vs production · crawl everything · redirect table test · no `.html` in `public/`.

**Visual gate:** Baselines: screenshots of the live `/alp`, `/alp/matthew-pfohl`, `/alp/danny-oconnell`, `/sf` taken before the port, both viewports; plus the text diff.

**Prompt**
```
[paste the preamble]
RULE (Michael): pixel-perfect to our mockups in screens/ and shots/ at 1440 and 390 wide, built as typed TSX components with Tailwind 4 tokens. No HTML files, no rewrites to HTML, no dangerouslySetInnerHTML or iframes of mockups, no pasted mockup HTML/CSS, no Tailwind CDN. Plan first and wait for my OK; the PR description must include the screenshot-diff report (route, viewport, diff ratio, masks).
Branch: phase-12-cleanup.
Do Phase 12: port /alp, /alp/matthew-pfohl, /alp/danny-oconnell and /sf to TSX with word-for-word identical content and the same URLs; retire classic-home.html, whats-new.html and public/a/*.html with 308 redirects only after I confirm; remove the last rewrites; add a CI check that fails if any .html file is in public/. Diff the rendered text before and after.
```

---

## 12. Open questions for Michael
1. **3D add-on and plan differences:** 3D costs real money (≈ $5 per space). Should the 3D walk stay paid, and how should Free and paid plans differ (volume, live-brochure limits, badge/branding removal, team seats, analytics depth, custom domain)? Not decided here.
2. Do contents and chapter cards count as billable pages (15 cr each)?
3. Anonymous drafts: keep 7 days? Allow a soft email capture before 09 to send "your brochure is waiting"?
4. Auth provider: Clerk (as in Prefabricated.co) or something lighter? **Blocks Phase 6.**
5. Default presentation for new books: wide or portrait? Reading light on by default?
6. Page curl as an optional style later (needs the brochure-3d rule lifted)? Photo depth on real photos?
7. Free-plan limits still in v2.js (2 live brochures, 300 views, 5 leads revealed, badge): keep any of them?
8. SMS/push for showing requests: wanted? (Needs a provider and cost.)
9. Marketing-site type: keep Instrument Serif + Inter, or move to Fraunces + DM Sans like the brochures and these mockups?
10. Fill the 180 blank event slots in `mindmap.html` (or mark "none").
11. Sold listings: keep live with a SOLD ribbon, or unpublish to stop hosting?
12. Receipts from Stripe instead of Resend to save the daily email cap?

13. **Database and ORM:** Neon Postgres with Drizzle (proposed), or another? File storage: Vercel Blob? Rate limits: Upstash Redis? **Blocks Phase 6.**
14. **Dependencies for Phase 0:** OK to add Playwright, Vitest, lucide-react, Radix primitives, clsx, tailwind-merge, class-variance-authority? Editor text engine Tiptap in Phase 5?
15. **Amend AGENTS.md and HANDOFF.md** (no static HTML, databases/auth in scope per phase, one UI kit, tests in CI) in the Phase 0 PR?
16. **Route prefix:** is `/app/…` fine, with `/dashboard` and `/guide` redirecting to `/app/brochures`?
17. **Retire:** the guided tour, `classic-home.html`, `whats-new.html`, the three `public/a/*` agent pages (308 to `/alp` pages)? AGENTS.md says not to change Active Life pages unasked.
18. **Free-plan limits in `v2.js`** (2 live brochures, 5 leads revealed, badge) and the `power` plan that the mockups don't show: drop all, or keep some?
19. **Unpushed work:** the review copy has 2 unpushed commits, uncommitted `viewer-chrome` edits and `brochure-send` files. Push them to `main` (or a branch) before Phase 0, or discard?
20. **Hard-coded fallback email** in `/api/request-brochure` is an Outlook address: which address should receive "any brand" requests (env var)?
21. **Vercel previews:** confirm every PR gets a preview deploy and that Vercel's build command stays `next build`.

---

## 13. Package index
- `docs/MIGRATION_MAP.md`: every screen mapped to its existing file, action, target route, components and data; existing pages with no mockup.
- `index.html`: screens in order with badges and screenshots.
- `screens/*.html`: 27 mockups (Prev/Next in the top bar). Mobile variants via responsive CSS (shots for 01, 08, 11, 12).
- `mindmap.html` + `assets/mindmap.js` + `assets/mindmap-data.js`; `events.csv`; `events.json`.
- `flipbook-prototype/`: approved playground copy (serve the folder; `index.html?wide=1&theater=1&light=1&chapters=1&drag=1&motion=1&pdf=1`).
- `shots/`: 1440×900 desktop full-page and 390×844 mobile screenshots.
- `assets/app.js` (sidebar, tooltips, tabs, toasts, popovers), `assets/editor.js` (inline editor), `assets/app.css`.
- `scripts/qa_clicks.py` (dead-click crawler → `docs/qa-report.json`), `scripts/test_editor.py` (editor + sidebar interaction tests, also shoots state screenshots).
- Archives: `fpm-core.tgz` (everything except `shots/`, `flipbook-prototype/`, `_ref/`; the Mac copy has its own `flipbook-prototype/`, which screens 06/08/13/17 load in iframes and links) and `fpm-shots.tgz` (screenshots).
- `scripts/build.py` (mockups), `scripts/events.py` (catalog + mind map), `scripts/shots.py` (screenshots), `scripts/md2html.py` (this doc → `HANDOFF.html`).

- Revision history: 15 Dec 2026 first handoff (4-phase estimate) · 15 Dec 2026 revised into the migration map and 14 PR-sized phases against `origin/main` `4506ad3`.