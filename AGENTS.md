<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Foliostead

Read `docs/HANDOFF.md` before changing the product. The skills in `.cursor/skills/` are the rules for a brochure, a profile, and email. A finished book is the flipbook, the PDF of those pages, and those same pages in the editor. Follow `.cursor/skills/brochure-book/SKILL.md`.

## Pixel-perfect TSX (Michael, 15 Dec 2026)

Every page is a typed React/TSX App Router route built with Tailwind 4 tokens from src/app/globals.css. It must match its mockup (docs/mockups/screens and the shots in e2e/visual/baselines) at 1440 and 390 wide. The visual-regression test and the dead-click crawler must pass before merge.

Not allowed: .html files in public/ for any route, rewrites to .html, dangerouslySetInnerHTML of page markup, iframes of mockups or static pages, pasting mockup HTML or CSS wholesale, the Tailwind CDN. Build the markup from shared components in src/components (ui kit first), and feed them typed props or typed server data, not hard-coded markup.

Shared UI lives in src/components/ui (one kit, no second library). Feature components live in src/components/{marketing,intake,app,editor,viewer}. Server logic stays in src/lib, with the route in src/app. Databases, auth, Stripe and Firecrawl come in only in the phase docs/CURSOR_HANDOFF.md names for them.

## Do not change these without being asked

- Brochure facts, prices, or the credit table in `public/dashboard/v2.js`.
- `/b/` link minting. Slugs stay random. Unknown slugs 404.
- The Active Life pages and the Harbor & Pine sample kit. They are different books.
- A demo so that it claims something was saved, sent, or charged.

## Before a push

`npm run lint`, `npm run typecheck`, `npm run build`, and `npm run test:e2e`. Pushing `main` deploys production. Do not deploy with the Vercel CLI from this folder.
