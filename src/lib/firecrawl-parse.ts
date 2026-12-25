import { emptyFacts, type DraftFacts } from "./brochure-draft";

export type ImportPhotoCandidate = {
  url: string;
  alt: string;
};

export type ImportReview = {
  sourceUrl: string;
  streetAddress: string;
  city: string;
  price: string;
  facts: DraftFacts;
  photos: ImportPhotoCandidate[];
};

type JsonLd = Record<string, unknown>;

function asRecord(value: unknown): JsonLd {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonLd) : {};
}

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : typeof value === "number" && Number.isFinite(value) ? String(value) : "";
}

function walkJsonLd(value: unknown, into: JsonLd[]) {
  if (Array.isArray(value)) {
    for (const item of value) walkJsonLd(item, into);
    return;
  }
  const row = asRecord(value);
  if (!Object.keys(row).length) return;
  into.push(row);
  if (row["@graph"]) walkJsonLd(row["@graph"], into);
}

function jsonLdNodes(metadata: Record<string, unknown>, html: string) {
  const nodes: JsonLd[] = [];
  walkJsonLd(metadata.jsonLd, nodes);
  const blocks = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) ?? [];
  for (const block of blocks) {
    const raw = block.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "");
    try {
      walkJsonLd(JSON.parse(raw) as unknown, nodes);
    } catch {
      // Ignore a broken JSON-LD block.
    }
  }
  return nodes;
}

function typesOf(node: JsonLd) {
  const value = node["@type"];
  if (typeof value === "string") return [value.toLowerCase()];
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string").map((item) => item.toLowerCase());
  return [];
}

function firstProduct(nodes: JsonLd[]) {
  return nodes.find((node) => typesOf(node).some((type) => type === "product" || type === "realestatelisting" || type === "house" || type === "singlefamilyresidence"));
}

function offerPrice(node: JsonLd | undefined) {
  if (!node) return "";
  const offers = node.offers;
  const offer = Array.isArray(offers) ? asRecord(offers[0]) : asRecord(offers);
  const price = asString(offer.price) || asString(node.price);
  if (!price) return "";
  if (/^\$/.test(price)) return price;
  const amount = Number(price);
  if (!Number.isFinite(amount)) return price;
  return amount.toLocaleString("en-US", { style: "currency", currency: asString(offer.priceCurrency) || "USD", maximumFractionDigits: 0 });
}

function clip(value: string, max: number) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function clipMultiline(value: string, max: number) {
  return value.replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
}

function moneyFromText(text: string) {
  const match = text.match(/\$\s?\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\$\s?\d{4,}/);
  return match ? match[0].replace(/\s+/g, "") : "";
}

function cityFromText(text: string) {
  const match = text.match(/\b([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*),\s*([A-Z]{2})\b/);
  return match ? `${match[1]}, ${match[2]}` : "";
}

function specFromText(text: string, pattern: RegExp) {
  const match = text.match(pattern);
  return match?.[1]?.trim() ?? "";
}

function markdownBullets(markdown: string) {
  return markdown
    .split("\n")
    .filter((line) => /^\s*[-*]\s+\S/.test(line))
    .map((line) => line.replace(/^\s*[-*]\s+/, "").trim())
    .filter((line) => line.length > 2 && line.length < 180)
    .slice(0, 12);
}

function aboutSection(markdown: string) {
  const match = markdown.match(/## About[^\n]*\n+([\s\S]*?)(?:\n## |\n# |$)/i);
  if (match?.[1]) return clipMultiline(match[1].replace(/!\[[^\]]*\]\([^)]+\)/g, ""), 4000);
  return "";
}

export function unwrapImageUrl(raw: string, pageUrl: string) {
  try {
    const url = new URL(raw, pageUrl);
    if (url.pathname === "/_next/image") {
      const inner = url.searchParams.get("url");
      if (!inner) return "";
      return new URL(inner, url.origin).toString();
    }
    url.hash = "";
    return url.toString();
  } catch {
    return "";
  }
}

function listingTokens(pageUrl: string) {
  try {
    const path = new URL(pageUrl).pathname.toLowerCase();
    const slug = path.split("/").filter(Boolean).pop() ?? "";
    return slug.replace(/[^a-z0-9]+/g, "-").split("-").filter((part) => part.length > 2);
  } catch {
    return [];
  }
}

function looksLikeChrome(url: string) {
  return /favicon|logo|sprite|icon|\/api\/og|avatar|placeholder/i.test(url);
}

function sameListing(url: string, tokens: string[], jsonLdImages: Set<string>) {
  if (jsonLdImages.has(url)) return true;
  if (!tokens.length) return true;
  const hay = url.toLowerCase();
  return tokens.filter((token) => hay.includes(token)).length >= Math.min(2, tokens.length);
}

function collectImages(
  pageUrl: string,
  scrapeImages: string[],
  markdown: string,
  html: string,
  product: JsonLd | undefined,
  ogImage: string,
) {
  const jsonLdImages = new Set<string>();
  const productImages = product?.image;
  const list = Array.isArray(productImages) ? productImages : productImages ? [productImages] : [];
  for (const item of list) {
    const raw = typeof item === "string" ? item : asString(asRecord(item).url);
    const url = unwrapImageUrl(raw, pageUrl);
    if (url) jsonLdImages.add(url);
  }
  const markdownImages = [...markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1] ?? "");
  const htmlImages = [...html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map((match) => match[1] ?? "");
  const tokens = listingTokens(pageUrl);
  const seen = new Set<string>();
  const photos: ImportPhotoCandidate[] = [];
  for (const raw of [...jsonLdImages, ...scrapeImages, ...markdownImages, ...htmlImages, ogImage]) {
    if (!raw.trim()) continue;
    const url = unwrapImageUrl(raw, pageUrl);
    if (!url || seen.has(url) || looksLikeChrome(url)) continue;
    if (!/^https:\/\//i.test(url)) continue;
    if (!/\.(jpe?g|png|webp|gif)(\?|$)/i.test(url) && !/\/images\//i.test(url)) continue;
    if (!sameListing(url, tokens, jsonLdImages) && jsonLdImages.size) continue;
    if (!sameListing(url, tokens, jsonLdImages) && tokens.length) continue;
    seen.add(url);
    photos.push({ url, alt: "" });
    if (photos.length >= 24) break;
  }
  return photos;
}

export function parseImportPage(input: {
  sourceUrl: string;
  markdown: string;
  html: string;
  images: string[];
  metadata: Record<string, unknown>;
}): ImportReview {
  const metadata = input.metadata;
  const nodes = jsonLdNodes(metadata, input.html);
  const product = firstProduct(nodes);
  const title =
    asString(product?.name) ||
    asString(metadata.ogTitle) ||
    asString(metadata["og:title"]) ||
    asString(metadata.title).split("|")[0]?.trim() ||
    "";
  const description =
    asString(product?.description) ||
    aboutSection(input.markdown) ||
    asString(metadata.ogDescription) ||
    asString(metadata.description);
  const price = offerPrice(product) || moneyFromText(input.markdown) || moneyFromText(asString(metadata.title));
  const address = asRecord(product?.address);
  const city =
    [asString(address.addressLocality), asString(address.addressRegion)].filter(Boolean).join(", ") ||
    cityFromText(input.markdown) ||
    cityFromText(asString(metadata.title)) ||
    cityFromText(description);
  const haystack = `${input.markdown}\n${description}`;
  const facts: DraftFacts = {
    ...emptyFacts,
    beds: specFromText(haystack, /(\d+(?:\.\d+)?)\s*(?:beds?|bd|br)\b/i),
    baths: specFromText(haystack, /(\d+(?:\.\d+)?)\s*(?:baths?|ba)\b/i),
    sqft: specFromText(haystack, /([\d,]+)\s*(?:sq\.?\s*ft|square feet)/i),
    built: specFromText(haystack, /\b(?:built|year)\s*[:\-]?\s*((?:19|20)\d{2})\b/i),
    description: clipMultiline(description, 4000),
    features: markdownBullets(input.markdown).map((item) => clip(item, 180)),
  };
  return {
    sourceUrl: input.sourceUrl,
    streetAddress: clip(title, 180),
    city: clip(city, 120),
    price: clip(price, 40),
    facts,
    photos: collectImages(
      input.sourceUrl,
      input.images,
      input.markdown,
      input.html,
      product,
      asString(metadata.ogImage) || asString(metadata["og:image"]),
    ),
  };
}
