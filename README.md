# Foliostead

Foliostead turns a property into one brochure: magazine pages, a PDF, a flipbook, and a 3D look-around. The live site is [foliostead.app](https://www.foliostead.app).

Another developer should start with [docs/HANDOFF.md](docs/HANDOFF.md). That file is the map, the rules, and the list of what is still a demo.

## Run it

Node 20 or newer. This repo uses npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` before you mint a brochure link. `/b/` links need `FOLIOSTEAD_LINK_SECRET`. The rest of the site runs without it.

## Check it

```bash
npm run lint
npm run build
```

Run both before pushing. There is no test suite yet.

## Ship it

Pushing `main` deploys production. Do not deploy with the Vercel CLI from this folder. The linked project in `.vercel` is an old unused project. The live site builds from GitHub.
