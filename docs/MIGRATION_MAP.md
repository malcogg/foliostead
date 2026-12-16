# Foliostead: production migration map

Prepared 15 Dec 2026. Planning only. Nothing here has been built, and no repo was modified.

**Planned against:** `malcogg/foliostead` `origin/main` at **`4506ad3`** ("Let the dashboard sidebar collapse to an icon rail from a control at the top.", 12 Dec 2026 17:17 ET). `git fetch` succeeded on 15 Dec 2026, 3:53 PM ET, and `origin/main` had not moved. File contents below were read from `git archive origin/main` (a throwaway copy in `/workspace/foliostead-plan-src`), not from the review copy's working tree, because the review copy differs from GitHub (see section 6, item 3).

**Non-negotiable:** every row below is built as typed TSX components, pixel-perfect to its mockup (`screens/` and `shots/`) at 1440 and 390 wide, and must pass the visual-regression gate, the dead-click crawler and the no-HTML check (`docs/CURSOR_HANDOFF.md` top section and 11.3). No row may ship as an `.html` file, an HTML rewrite, an iframe or `dangerouslySetInnerHTML`. Pages with no mockup are compared with a screenshot of the current live page taken before the port.

Companion docs: `docs/CURSOR_HANDOFF.md` (phased build plan and Cursor prompts), `HANDOFF.html` (same, as a web page). Mockups are in `screens/`.

---

## 1. What the repo actually is today

| Area | What is there on `origin/main` |
| --- | --- |
| Framework | Next **16.5.1** App Router, React **19.3.1**, Tailwind **4.3.3** via `@tailwindcss/turbopack`, TypeScript 5, ESLint 10, npm. `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`. Only dependencies are next, react, react-dom. |
| React pages | **None.** `src/app` has `layout.tsx` (Geist fonts, site background), `globals.css` (tokens: paper `#F6F5F1`, ink `#0C0D0F`, accent `#FF5A1F`, muted, line) and **no `page.tsx`**. Every visible page is static HTML in `public/`, mapped to clean URLs by `beforeFiles` rewrites in `next.config.ts`. |
| Route handlers | `POST /api/flipbook` (mints a `/b/` slug), `GET /b/[slug]` (serves `content/flipbooks/*.html` or 404), `POST /api/request-brochure` (Resend REST call if `RESEND_API_KEY` is set). Library: `src/lib/flip-link.ts` (HMAC slugs, `FLIP_KINDS` append-only, needs `FOLIOSTEAD_LINK_SECRET`). |
| **Auth** | **None.** `public/assets/auth-sheet.js` is a demo: a valid form opens `/dashboard` and stores nothing. |
| **Payments** | **None.** The wallet "Add credits" sheet in `public/dashboard/v2.js` is a demo and charges nothing. Prices live in `P` / `PACKS` in `v2.js` and in `public/pricing.html`. |
| **Database** | **None.** HANDOFF says add one only when a brochure must survive a refresh; planned tables: company, agent, brochure, share, lead. |
| **File storage** | **None.** Sample photos, page images and PDFs are committed under `public/assets/` and `public/brochure-demo/`. |
| Email | `/api/request-brochure` only (Resend by REST, optional). `src/lib/brochure-send.ts` and `/api/brochure-send` exist **only in the review copy's uncommitted files**, not on GitHub. |
| CI and tests | **None.** No `.github/`, no test framework. README: "There is no test suite yet." Deploy is GitHub `main` → Vercel (pushing `main` deploys www.foliostead.app). |
| Skills and rules | `.cursor/skills/` (brochure-pdf, brochure-3d, brochure-send, company-profile, agent-profile, builder-profile) and `.cursor/rules/brochure-send.mdc`. |

**Consequence for the plan:** there is no existing auth, payment, database or storage to "keep". Everything in those layers is a new decision (section 6). The existing things to keep are the brand tokens, the credit prices (1 credit = 1 cent), `/b/` link minting, the sample books, and the demo-honesty rules.

---

## 2. Counts

| Action | Count | Screens |
| --- | --- | --- |
| **UPDATE** existing TSX page | **0** | There are no existing TSX pages. (Existing TSX/TS that gets updated: `layout.tsx`, `globals.css`, `next.config.ts`, `/b/[slug]/route.ts`, `/api/flipbook`, `/api/request-brochure`, `flip-link.ts`; see section 5.) |
| **REPLACE** static HTML/JS with TSX | **11** | 00, 00c, 01, 09, 10, 12, 12e, 14, 16, 18, 19 |
| **NEW** route | **16** | 00b, 01e, 02, 03, 04, 04e, 05, 06, 07, 08, 10e, 11, 13, 15, 17, 20 |
| Total | **27** | |

Plus one **non-mockup** row, the flipbook viewer `/b/[slug]` (UPDATE of an existing route handler → TSX page), because the approved playground is its design.

States that share a route with their parent screen (01e, 04e, 10e, 12e) are built as component states of that route, not separate URLs.

---

## 3. Screen-by-screen map

Phase numbers refer to `docs/CURSOR_HANDOFF.md` section 11. "Existing" = on `origin/main` today. Tab state uses `?tab=` in the URL (server-readable), not a hash. Sidebar items link to `?tab=` URLs.

| # | Screen | Existing repo file / route | Action | Target App Router path | Main components | Data / API | Notes | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 00 | Homepage (keep as is + hero input) | `public/index-mosaic.html` (154 KB, `/` rewrite). Loads Tailwind from `cdn.tailwindcss.com`, `flip-links.js`, `auth-sheet.js`, `guide.js`, `brochure-price.js` | REPLACE | `src/app/(marketing)/page.tsx` | `MarketingNav`, `Hero`, `LinkPasteForm` (client), `SampleBookCards`, `OpenBookButton`, `PricingTeaser`, `Footer`; server components for everything else | Existing: `POST /api/flipbook` (sample links). NEW: `POST /api/drafts` for the hero form (until Phase 7 the form just navigates to `/new?src=`) | **Michael, 16 Dec 2026: keep today's homepage exactly as it is; the only change is a link-paste input in the hero.** `screens/00-homepage.html` is not a reference; the visual baseline is a screenshot of the current live page. Port every section, copy, fact, image and link verbatim; do not invent or trim. Drop only the `cdn.tailwindcss.com` script (rebuilt in tokens). Photos via `next/image`. 7R stays off the page. Change the "up to 20 pages" copy to no-cap wording. Hero stays a server component with one small client form. 3D hero is a later slot. | 10 |
| 00b | Capture guide | none | NEW | `src/app/(marketing)/capture-guide/page.tsx` | `TierCards` (stills, 360, walk), `WalkSteps`, `WeakSpots`, `DownloadButton` | None. One-page PDF is a file in `public/downloads/` | Static content in TSX, not HTML. Real captures only; no AI imagery. | 1 |
| 00c | Pricing | `public/pricing.html` (served at `/pricing.html`, no rewrite), `public/pricing-tool.html`, `public/assets/brochure-price.js` | REPLACE | `src/app/(marketing)/pricing/page.tsx` | `PricingTable`, `PackCards`, `FreeVsPaid`, `QuoteCalculator` (client), `Faq` | None at runtime. Typed constants from `src/lib/pricing.ts` (moved verbatim from `v2.js P/PACKS`; do not change a value) | 308 `/pricing.html` → `/pricing`. Fold `pricing-tool.html` into a `#quote` section. Free card per 15 Dec (full features, no page cap). Remove the 10/20-page copy. | 1 |
| 01 | Source: paste link / upload | `v2.js` new-brochure modal (`s1/find/pick`) and dashboard "Listings" import card | REPLACE | `src/app/(intake)/new/page.tsx` | `SourceTabs` (link/upload/manual), `RightsCheckbox`, `IndustrySelect`, `UploadDropzone` | NEW: `POST /api/drafts`, `POST /api/uploads` | Blocklist (zillow.com, realtor.com, redfin.com, homes.com) checked **before any paid call**, on server. Rights checkbox required. 01e is the error state of this route. | 7 |
| 01e | Import failed / unsupported | none | NEW | state of `/new` | `SourceError` (two cards) | Error codes from `POST /api/drafts` | Unsupported source and blocked/timeout both keep partial data. | 7 |
| 02 | Import in progress | the fake "Finding listings…" spinner in `v2.js` | NEW | `src/app/(intake)/new/[draftId]/import/page.tsx` | `ImportSteps`, `FoundFacts`, `PhotoStream` | NEW: `GET /api/drafts/[id]/import` (poll 1.5 s or SSE) | No charge here; 16 cr at publish. Never claims a step finished that did not. | 7 |
| 03 | Review details | none (dashboard "property card" is a demo) | NEW | `src/app/(intake)/new/[draftId]/details/page.tsx` | `FactsForm` with provenance tags, `FeatureChips`, `AgentCard`, `FloorPlanSlot` | NEW: `PATCH /api/drafts/[id]` | This is the one place with form fields (facts drive many pages). Blank fields never print. Floor-plan page only if a file exists. Also reachable from the editor right rail. | 7 |
| 04 | Photos and story | none | NEW | `src/app/(intake)/new/[draftId]/photos/page.tsx` | `PhotoGrid` (drag, cover star), `ChapterLanes`, `PageCounter` | NEW: `POST /api/uploads`, `PATCH /api/drafts/[id]` | No page cap. Default chapters from the playground. | 7 |
| 04e | Photo issues | none | NEW | state of `/photos` (`?checks=1`) | `PhotoChecks` (resolution, aspect, blur, exposure, duplicates) | NEW: checks run in the upload job (sharp) | PDF marked "screen quality" when photos are soft. Sample is the real 1024 px Lake Shore set. | 7 |
| 05 | Branding | dashboard `#brand` pane (company name, paper, ink, accent) | NEW | `src/app/(intake)/new/[draftId]/branding/page.tsx` | `BrandKitEditor` (shared with 16), `CoverPreview` | NEW: brand_kit rows | Defaults stay paper `#F6F5F1` / ink `#0C0D0F` / accent `#FF5A1F` (site) and brochure `#FBFAF7` / `#101B3A` / `#B08D4C`. Active Life logo on its navy plate, no border/radius. | 7 |
| 06 | Style and presentation | none | NEW | `src/app/(intake)/new/[draftId]/style/page.tsx` | `LayoutPicker`, `FeatureToggles`, `LivePreview` (iframe-free `FlipbookViewer`) | NEW: `brochure.flags` via `PATCH` | Toggles on every plan including Free. Preview uses the Phase 4 viewer. | 7 |
| 07 | Add-ons: 360° and 3D walk | 360° look-around exists inside `content/flipbooks/*.html` (priced 40 cr) | NEW | `src/app/(intake)/new/[draftId]/addons/page.tsx` | `PanoUploader`, `WalkUploader` (per space), `CaptureChecks` | NEW: `POST /api/addons/3d` | 3D only from real captured frames per the capture guide; never from AI imagery. 3D finishes after publish. | 7 (UI), 11 (worker) |
| 08 | Preview: flipbook + PDF | `GET /b/[slug]` route handler (HTML) | NEW | `src/app/(intake)/new/[draftId]/preview/page.tsx` | `FlipbookViewer` (Phase 4), `PdfPreview`, `PreviewTabs` | NEW: `POST /api/drafts/[id]/preview` | Embeds the same viewer component as `/b/[slug]`. Anonymous, noindex. | 7 |
| 09 | Account | `public/assets/auth-sheet.js` + `auth-sheet.css` (demo) | REPLACE | `src/app/(intake)/new/[draftId]/account/page.tsx` and `src/app/(auth)/sign-in/[[...rest]]/page.tsx` | `AuthPanel` (provider component), `ClaimDraft` | NEW: provider session, `POST /api/drafts/[id]/claim` | **Needs Michael's provider decision.** Sign-up sits after preview, before checkout. Placeholders stay Michael / `michael@example.com` only while auth is a demo. | 6 |
| 10 | Plan and checkout | wallet "Add credits" demo sheet (`v2.js` steps 1–3, `PACKS`) | REPLACE | `src/app/(intake)/new/[draftId]/checkout/page.tsx` and `/app/billing` add-credits | `QuoteSummary`, `PackPicker`, `AutoRefillToggle`, `PaymentElement` | NEW: `POST /api/checkout`, `POST /api/webhooks/stripe` | Quote math from `src/lib/pricing.ts`; sample 16 + 375 + 25 + 40 = 456 cr, 200 free applied. Never shows "charged" unless Stripe confirms. | 8 |
| 10e | Payment failed | none | NEW | state of `/checkout` | `PaymentFailed` | Stripe error codes | Draft kept; retry or finish later. | 8 |
| 11 | Publish and share | viewer "Send" (`mailto:`), `public/assets/qr.js`, `flip-links.js`, `POST /api/flipbook` | NEW | `src/app/(app)/app/brochures/[id]/share/page.tsx` | `ShareLink`, `EmailToClient`, `EmbedCode`, `QrDownload`, `PdfDownloads`, `SocialSizes` | Existing: `POST /api/flipbook` (add owner check). Existing-local: `/api/brochure-send` (not on main). NEW: `POST /api/brochures/[id]/publish`, share rows | "Email sent" only after save and send both succeed (brochure-send rule). Replace `mailto:`. QR via a typed wrapper of `qr.js`. | 8 |
| 12 | Brochures | `dashboard.html` `#brochures` pane, `v2.js` `decorate()` | REPLACE | `src/app/(app)/app/brochures/page.tsx` (`/app` redirects here) | `AppShell`, `Sidebar`, `BrochureCard`, `BrochureTable`, `StatusPill`, `SearchBox` | Phase 2: typed demo fixtures labelled "Demo · sample data". Phase 9: brochure query | `/dashboard` and `/guide` 308 → `/app/brochures`. | 2a |
| 12e | Brochures, empty | `dashboard.html` "No brochures yet" | REPLACE | state of `/app/brochures` | `EmptyState` | none | First-visit state. | 2a |
| 13 | Brochure editor | none | NEW | `src/app/(app)/app/brochures/[id]/edit/page.tsx` | `EditorShell`, `PageCanvas` (contenteditable), `FormatBar`, `PhotoPopover`, `PageStrip`, `PageBar`, `RightRail` | Phase 5: fixture brochure + `PATCH /api/brochures/[id]/pages/[n]` (NEW) | Inline editing, no left form fields. Sidebar collapsed by default here. Mockup wires page 6 only; production must edit every text slot. Rewrite = 3 cr. | 5 |
| 14 | Leads (+ Showings, Follow-ups) | `dashboard.html` `#leads`, `#showings`, `#auto`; `v2.js` `renderLeads` | REPLACE | `src/app/(app)/app/leads/page.tsx` with `?tab=` with all, new, showings, follow-ups | `LeadsTable`, `LeadDetail`, `ShowingsList`, `FollowUpSequence`, `Tabs` | Phase 2b: fixtures. Phase 9: `POST /api/leads` (NEW, rate-limited), lead rows | Answers only from listing facts. Sidebar items Showings and Automations are links to the tabs. | 2b |
| 15 | Analytics | none (Insights is a priced add-on, 10 cr/mo, not built) | NEW | `src/app/(app)/app/analytics/page.tsx` | `StatCards`, `ViewsChart` (SVG), `ChapterDropoff`, `SourcesDevices` | Phase 3: fixtures. Phase 9: `POST /api/events` beacon, `view_event` | Server-rendered charts, no chart library needed. | 3 |
| 16 | Brand kit | `dashboard.html` `#brand` | REPLACE | `src/app/(app)/app/brand/page.tsx` | `BrandKitEditor` (shared with 05), `KitList` | Phase 2a: local demo state. Phase 9: brand_kit rows | Colours applied for this visit only until storage exists (honest demo). | 2a |
| 17 | 3D jobs and add-ons | dashboard "No 3D view yet" empty state | NEW | `src/app/(app)/app/addons/page.tsx` | `JobTable`, `PipelineSteps`, `JobActions` | Phase 3: fixtures. Phase 11: `addon_job`, `GET /api/addons/[jobId]` | 3D optional, never the lead. | 3 |
| 18 | Billing and credits | `dashboard.html` `#wallet`, `#usage`; `v2.js` `renderWallet`, `renderUsage`, `P`, `PACKS` | REPLACE | `src/app/(app)/app/billing/page.tsx` | `BalanceCard`, `PlanCard`, `Ledger`, `UsageBars`, `AutoRefill` | Phase 2a: `src/lib/pricing.ts` + fixtures. Phase 8/9: ledger + Stripe | The `P` and `PACKS` values do not change. Free keeps 200 credits a month with full features. | 2a |
| 19 | Settings and team | `dashboard.html` `#keys` (API keys / MCP demo), `public/agents.html` | REPLACE | `src/app/(app)/app/settings/page.tsx` with `?tab=` with workspace, team, notifications, api | `SettingsTabs`, `TeamTable`, `NotifyPrefs`, `ApiKeys` | Phase 2b: fixtures. Phase 9: team + prefs rows | The API/MCP tab stays honest: `https://foliostead.app/mcp` does not answer and no keys are issued. | 2b |
| 20 | Notifications | none | NEW | `src/app/(app)/app/notifications/page.tsx` | `Feed`, `Tabs`, `MarkRead` | Phase 3: fixtures. Phase 9: notification rows | Counts against the ~90 emails/day Resend cap when email is on. | 3 |
| V | Flipbook viewer (approved playground) | `GET /b/[slug]` route handler → `content/flipbooks/{a1a-3d,lake-3d,7r,7r-3d,hp,16ft}.html`, `public/assets/viewer-chrome.*` | UPDATE (handler → TSX) | `src/app/(viewer)/b/[slug]/page.tsx` | `FlipbookViewer` (client leaf engine), `ViewerChrome`, `ChapterMenu`, `ReadingLight`, `TheaterMode`, `LeadWidget` | Existing: `readFlipLink` from `src/lib/flip-link.ts`. NEW: book data (JSON) instead of fixed HTML | **Do not redesign.** Port `flipbook-playground` DOM and CSS unchanged; the engine becomes a typed client module. Legacy kinds keep opening via the old handler until their JSON versions pass a pixel diff. | 4 |

---

## 4. Route and redirect checklist

Every ported page must, in the same PR: add the TSX route, **delete its `beforeFiles` rewrite** (a `beforeFiles` rewrite wins over an App Router route), delete the static file, and add a 308 redirect from the old URL.

| Old URL | Old file | New | Redirect |
| --- | --- | --- | --- |
| `/` | `index-mosaic.html` | `/` (TSX) | n/a (remove rewrite) |
| `/pricing.html` | `pricing.html` | `/pricing` | 308 |
| `/pricing-tool.html` | `pricing-tool.html` | `/pricing#quote` | 308 |
| `/agents.html` | `agents.html` | `/agents` | 308 |
| `/whats-new.html` | `whats-new.html` | retired | 308 → `/` (Phase 12) |
| `/dashboard`, `/guide`, `/dashboard.html` | `dashboard.html` + `dashboard/` + `v2/` | `/app/brochures` | 308 |
| `/all`, `/any-brand` | `all.html` | `/any-brand` | `/all` → `/any-brand` 308 |
| `/index.html` | `classic-home.html` | retired | 308 → `/` (Phase 12) |
| `/a/active-life`, `/a/active-life-properties`, `/a/matthew-pfohl` | `public/a/*.html` | `/alp/danny-oconnell`, `/alp`, `/alp/matthew-pfohl` | 308 (Phase 12, Michael to confirm) |
| `/alp`, `/alp/*`, `/sf` | `public/alp/*`, `public/sf/*` | same URLs, TSX | none (content verbatim) |
| `/b/[slug]` | route handler | same URL, TSX page | none |

---

## 5. Existing production pages and files with NO mockup

| Existing page / file | Today | Decision | Phase | Why |
| --- | --- | --- | --- | --- |
| `public/all.html` (`/all`, `/any-brand`) | "Turn any product, property or brand into a brochure". Request form posting to `/api/request-brochure`. Loads Tailwind CDN | **STAY, restyled and ported to TSX** at `/any-brand` | 10 | It is the any-industry entry point (Foliostead is not only real estate). Same copy and form behaviour; the form says nothing was sent or stored unless it was. |
| `public/agents.html` (`/agents.html`) | MCP / AI-agent page | **STAY, ported to TSX** at `/agents`, linked from Settings → API/MCP (19) | 1 | Public docs page. Keep the honest line that `/mcp` does not answer yet. |
| `public/pricing-tool.html` | Price sheet + quote calculator, linked from the homepage | **Merged into `/pricing`** as a Quote section, then retired | 1 | One pricing source of truth. |
| `public/whats-new.html` | "What's new in v2" | **RETIRE** (308 → `/`) | 12 | v2 copy goes stale with this build; links to `/a/*`. Michael to confirm. |
| `public/classic-home.html` (`/index.html`) | Old homepage, unlinked, Tailwind CDN | **RETIRE** | 12 | HANDOFF says it "stays unlinked"; it still ships 62 KB and a CDN script. Michael to confirm. |
| `public/a/*.html` (3 pages) | Older agent profile pages, rewrites exist, linked only from `whats-new.html` | **RETIRE** with 308 to the `/alp` equivalents | 12 | Superseded by `/alp` pages. Michael to confirm because AGENTS.md says do not change Active Life pages unasked. |
| `public/alp/*` (company + 2 agents), `public/sf/index.html` | Active Life and Simplify Further pages | **STAY**; port to data-driven TSX profile routes with **verbatim content**, same URLs | 12 | Different books and different brokerages; no copy changes. Follows the company-profile and agent-profile skills. |
| `public/dashboard.html`, `dashboard/dash.js`, `dash.css`, `v2.js`, `public/v2/*` | Static workspace demo | **RETIRE** after Phase 2b | 2b | Replaced by 12, 14, 16, 18, 19. `P` and `PACKS` move verbatim to `src/lib/pricing.ts` first. |
| `public/assets/guide.js`, `guide.css` (guided tour, `/guide`) | Product tour across homepage and dashboard | **RETIRE** | 2b | Conflicts with "minimal text" and "no dead clicks"; Michael to confirm. If wanted, rebuild as a small `ProductTour` client component. |
| `public/assets/auth-sheet.js`, `.css` | Demo sign-up / sign-in | **RETIRE** | 6 | Replaced by screen 09 and real auth. |
| `public/assets/brochure-price.js` | Price helper on pages | **RETIRE** | 1–10 | Replaced by `src/lib/pricing.ts`. |
| `public/assets/flip-links.js` | Client script that asks `/api/flipbook` for a slug | **RETIRE** | 4 | Replaced by `OpenBookButton` (client, posts to `/api/flipbook`; slugs still never minted in client code). |
| `public/assets/qr.js` | QR generator | **STAY**, wrapped as `src/lib/qr.ts` | 8 | Used by screen 11. |
| `public/assets/viewer-chrome.css`, `viewer-chrome.js` | Shared brochure chrome | **STAY unchanged** until Phase 4 ports it into `FlipbookViewer` | 4 | Approved design. |
| `content/flipbooks/*.html` (6) | Books served at `/b/[slug]` | **STAY** until JSON versions pass a pixel diff, then retire | 4 / 12 | `FLIP_KINDS` stays append-only; `7r` and `7r3d` keep opening old links. |
| `public/brochure-demo/*`, `public/assets/{listing,listings,pages,tour,mosaic,agents,brand}/*` | PDFs, page images, fonts, photos | **STAY** (assets, not pages); move to `next/image` where used in TSX | all | Not pages. |
| `public/downloads/foliostead-skill/` | Draft skill for outside agents | **STAY** | n/a | A file, not a page. |
| `public/{file,globe,next,vercel,window}.svg` | create-next-app leftovers | **DELETE** if unreferenced | 12 | Dead files. |
| `src/app/layout.tsx` | Geist fonts, site background | **UPDATE** | 0 | Fonts decision (open question 9); root layout stays minimal; app and marketing get their own nested layouts. |
| `src/app/api/flipbook`, `/b/[slug]`, `src/lib/flip-link.ts` | Link minting and serving | **UPDATE** | 4, 8 | Keep slug rules (random, 404 unknown). Add owner check and rate limit; do not mint in the client. |
| `src/app/api/request-brochure` | /all form to Resend | **UPDATE** | 10 | Remove the hard-coded fallback recipient and `onboarding@resend.dev` sender; add rate limit and quota guard. |
| `src/app/api/brochure-send`, `src/lib/brochure-send.ts` | Locked email (review copy only) | **STAY**; commit to `main` first | before 8 | Not on GitHub. Follows `.cursor/rules/brochure-send.mdc`. |
| `scripts/render_agent_brochure.py` | Fixed 8-page PDF builder | **STAY, do not run**; replaced by the print route | 8 | Page count must not be fixed. |
| `public/mobile-brochure-mock.html`, `look.js`, `look.css` (review copy only) | Phone brochure target | **STAY out of `public/` pages**; build only when Michael asks | n/a | `docs/mobile-brochure-next.md` says do not build until asked. |

---

## 6. Conflicts and decisions for Michael

1. **AGENTS.md and `docs/HANDOFF.md` forbid parts of this plan.** They say public pages are HTML in `public/`; no database, auth provider or paid API until HANDOFF says so; no feature folders or second component library; no test framework until something breaks twice. Phase 0 must amend both files in its PR. Needs your OK.
2. **No auth, payments, database or storage exist.** The earlier handoff proposed Clerk, Neon, Vercel Blob, Upstash and Stripe because they are the Prefabricated.co stack; none of them is in this repo. Decide before Phase 6.
3. **The review copy is not `origin/main`.** It has 2 unpushed commits (`5fcc43f`, `7482a8c`: phone brochure notes, `docs/mobile-brochure-next.md`), uncommitted `viewer-chrome` edits, untracked `look.js`, `look.css`, `mobile-brochure-mock.html`, `src/lib/brochure-send.ts` and `src/app/api/brochure-send/`, and 71 deleted `brochure-demo/out` files. Push or discard before Cursor starts, or Cursor works from a main that lacks `brochure-send`.
4. **Page-cap rules still live in the repo:** `docs/HANDOFF.md`, `.cursor/skills/brochure-pdf/SKILL.md`, `v2.js` (`FEATURES.pages20`, `maxPages`, page select to 20), `pricing.html`, `index-mosaic.html`, `dashboard.html`. Handled in Phases 0, 1, 2a.
5. **Free-plan locks in `v2.js`** (locked list, 2 live brochures, 5 leads revealed, badge) conflict with "Free gets full features". The `power` plan also exists in `v2.js` but not in the mockups. Decide which limits survive (open question 7).
6. **Hard-coded fallback recipient** in `/api/request-brochure` is an Outlook address; you do not use Outlook. Replace with an env var and fail closed.
7. **Fonts and tokens:** site uses Instrument Serif + Inter, brochures use Fraunces + DM Sans, `layout.tsx` loads Geist. Pick one site type system (open question 9).
8. **Tailwind from a CDN** in `index-mosaic`, `all`, `classic-home` is slow and unpinned; removed by the ports.
9. **No CI exists.** Phase 0 adds GitHub Actions and Playwright. New dev dependencies (Playwright, a unit-test runner, lucide-react, Radix primitives) need your OK.
10. **URL change:** `/dashboard` becomes `/app/brochures` (308). Confirm you are happy with the `/app` prefix.
11. **Demo honesty until Phase 6:** UI phases 2 and 3 run on typed fixtures and must label "Demo · sample data" and never say saved, sent or charged.
12. **PR previews:** the plan assumes Vercel builds a preview for every PR branch (GitHub → Vercel). Verify in the Vercel project; `.vercel/` in the repo points at an unused project.
