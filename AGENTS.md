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

Read `docs/HANDOFF.md` before changing the product. The skills in `.cursor/skills/` are the rules for a brochure, a profile, and email.

## Where code belongs

Public pages are HTML in `public/`. Clean URLs are rewrites in `next.config.ts`. A route belongs in `src/app`. The work behind it belongs in `src/lib`. `src/lib/flip-link.ts` is the pattern.

Do not split the site into feature folders, a second component library, or a second design system. Do not add a database, an auth provider, or a paid API until `docs/HANDOFF.md` says that step is in scope.

## Do not change these without being asked

- Brochure facts, prices, or the credit table in `public/dashboard/v2.js`.
- `/b/` link minting. Slugs stay random. Unknown slugs 404.
- The Active Life pages and the Harbor & Pine sample kit. They are different books.
- A demo so that it claims something was saved, sent, or charged.

## Before a push

`npm run lint` and `npm run build`. Pushing `main` deploys production. Do not deploy with the Vercel CLI from this folder.
