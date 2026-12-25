import type { BrochureDraft } from "./brochure-draft";
import { cleanCity, identityName, realFact } from "./brochure-facts";
import { allowedPhotoSrc, resolveEditorPages } from "./editor-pages";
import type { FlipKind } from "./flip-link";

export const PUBLIC_ORIGIN = "https://www.foliostead.app";

export type BrochureOgCard = {
  kind: string;
  title: string;
  description: string;
  eyebrow: string;
  detail: string;
  byline: string;
  accent: string;
  pages: number;
  cover: string;
  peek: string;
};

const CARDS: Record<FlipKind, Omit<BrochureOgCard, "kind" | "eyebrow">> = {
  hastings: {
    title: "Hastings FL 32145",
    description: "Hastings FL 32145 · 1.25 acres · $8,000. Tiffany Baughn, Keller Williams Classic.",
    detail: "$8,000 · Hastings FL 32145 · 1.25 acres",
    byline: "Tiffany Baughn · Keller Williams Classic",
    accent: "#2F5D50",
    pages: 9,
    cover: "/assets/listings/hastings-o6449907/page-01.webp",
    peek: "/assets/listings/hastings-o6449907/page-02.webp",
  },
  ls3d: {
    title: "220 Lake Shore DR #1008",
    description: "220 Lake Shore DR #1008 · Lake Park, FL · $1,895,000. Matthew Pfohl, Active Life Properties.",
    detail: "$1,895,000 · Lake Park, FL",
    byline: "Matthew Pfohl · Active Life Properties",
    accent: "#2F5D50",
    pages: 15,
    cover: "/brochure-demo/out/web/lake-shore-1008/p1.jpg",
    peek: "/brochure-demo/out/web/lake-shore-1008/p2.jpg",
  },
  a1a3d: {
    title: "1660 S Highway A1A #122",
    description: "1660 S Highway A1A #122 · Jupiter, FL · $1,435,000. Matthew Pfohl, Active Life Properties.",
    detail: "$1,435,000 · Jupiter, FL",
    byline: "Matthew Pfohl · Active Life Properties",
    accent: "#2F5D50",
    pages: 14,
    cover: "/brochure-demo/out/web/a1a-122/p1.jpg",
    peek: "/brochure-demo/out/web/a1a-122/p2.jpg",
  },
  "7r": {
    title: "425 S Beach Rd #7R",
    description: "425 S Beach Rd #7R · Tequesta · $4,400,000. Danny O'Connell, Active Life Properties.",
    detail: "$4,400,000 · Tequesta",
    byline: "Danny O'Connell · Active Life Properties",
    accent: "#2F5D50",
    pages: 8,
    cover: "/brochure-demo/out/web/tequesta-7r/p1.jpg",
    peek: "/brochure-demo/out/web/tequesta-7r/p2.jpg",
  },
  "7r3d": {
    title: "425 S Beach Rd #7R",
    description: "425 S Beach Rd #7R · Tequesta · $4,400,000. Danny O'Connell, Active Life Properties.",
    detail: "$4,400,000 · Tequesta",
    byline: "Danny O'Connell · Active Life Properties",
    accent: "#2F5D50",
    pages: 8,
    cover: "/brochure-demo/out/web/tequesta-7r/p1.jpg",
    peek: "/brochure-demo/out/web/tequesta-7r/p2.jpg",
  },
  hp: {
    title: "16ft Studio",
    description: "16ft Studio · $23,000. Harbor & Pine.",
    detail: "$23,000",
    byline: "Harbor & Pine",
    accent: "#B08D4C",
    pages: 6,
    cover: "/brochure-demo/out/web/harbor-pine/p1.jpg",
    peek: "/brochure-demo/out/web/harbor-pine/p2.jpg",
  },
  "16ft": {
    title: "16ft Studio",
    description: "16ft Studio · $23,000. Simplify Further.",
    detail: "$23,000",
    byline: "Simplify Further",
    accent: "#2F5D50",
    pages: 6,
    cover: "/brochure-demo/out/web/simplify-further/p1.jpg",
    peek: "/brochure-demo/out/web/simplify-further/p2.jpg",
  },
};

export function brochureOgCard(kind: FlipKind): BrochureOgCard {
  const card = CARDS[kind];
  return {
    kind,
    ...card,
    eyebrow: `INTERACTIVE BROCHURE · ${card.pages} PAGES`,
  };
}

function firstAllowedPhoto(page: { photos: { src: string }[] } | undefined) {
  const src = page?.photos.find((photo) => photo.src && allowedPhotoSrc(photo.src))?.src ?? "";
  return src;
}

function joinFacts(parts: string[]) {
  return parts.map((part) => part.trim()).filter(Boolean).join(" · ");
}

/** Magazine Desk card from a live self-serve book. Uses only stored facts and allowed photos. */
export function brochureOgCardFromDraft(draft: BrochureDraft): BrochureOgCard {
  const pages = resolveEditorPages(draft).filter((page) => !page.hidden);
  const title = draft.streetAddress.trim();
  const beds = realFact(draft.facts.beds);
  const baths = realFact(draft.facts.baths);
  const sqft = realFact(draft.facts.sqft);
  const specs = joinFacts([beds, baths, sqft ? `${sqft} sq ft` : ""]);
  const detail = joinFacts([draft.price, cleanCity(draft.city), specs]);
  const byline = joinFacts([draft.brand.contactName, draft.brand.companyName].map((part) => part.trim()).filter(Boolean)) || identityName(draft.brand);
  const description = joinFacts([title, detail, byline.replaceAll(" · ", ", ")]);
  return {
    kind: draft.kind,
    title,
    description: description || title,
    eyebrow: `INTERACTIVE BROCHURE · ${pages.length} PAGES`,
    detail,
    byline,
    accent: draft.brand.colors.accent,
    pages: pages.length,
    cover: firstAllowedPhoto(pages[0]),
    peek: firstAllowedPhoto(pages[1]),
  };
}

export function sharePageUrl(slug: string) {
  return `${PUBLIC_ORIGIN}/b/${encodeURIComponent(slug)}`;
}

export function shareImageUrl(slug: string) {
  return `${PUBLIC_ORIGIN}/api/og/brochure/${encodeURIComponent(slug)}`;
}

function escapeAttr(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Share tags for a valid /b/ book. Absolute URLs so Facebook, iMessage, and X can fetch the card. */
export function withShareMeta(html: string, slug: string, card: BrochureOgCard) {
  if (!html.includes("<head>")) return html;
  const page = escapeAttr(sharePageUrl(slug));
  const image = escapeAttr(shareImageUrl(slug));
  const title = escapeAttr(card.title);
  const description = escapeAttr(card.description);
  const tags = [
    `<meta property="og:url" content="${page}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
  ].join("");
  return html.replace("<head>", `<head>${tags}`);
}
