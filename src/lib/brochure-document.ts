import type { BrochureDraft } from "./brochure-draft";
import { tokensForStyle } from "./brochure-designs";
import { cleanCity, identityName, photoLabel, realFact } from "./brochure-facts";
import { allowedPhotoSrc, type EditorPage } from "./editor-pages";

export type BrochurePhoto = { src: string; caption: string };

export type BrochureDocument = {
  title: string;
  city: string;
  price: string;
  specs: { value: string; label: string }[];
  storyEyebrow: string;
  storyTitle: string;
  story: string[];
  highlights: string[];
  nearbyEyebrow: string;
  nearbyTitle: string;
  nearbyBody: string;
  photos: {
    cover?: BrochurePhoto;
    bleed?: BrochurePhoto;
    duoA?: BrochurePhoto;
    duoB?: BrochurePhoto;
    featC?: BrochurePhoto;
    nearA?: BrochurePhoto;
    nearB?: BrochurePhoto;
    gallery: BrochurePhoto[];
  };
  company: string;
  agent: string;
  phone: string;
  email: string;
  logoSrc: string;
  headshotSrc: string;
  mls: string;
  hoa: string;
  pricePerSqft: string;
  qrPath: string;
  paper: string;
  ink: string;
  accent: string;
  muted: string;
  heading: string;
  body: string;
  rule: string;
  dark: string;
};

function pageText(page: EditorPage | undefined) {
  if (!page) return { eyebrow: "", title: "", body: [] as string[] };
  return {
    eyebrow: page.kicker.text.trim(),
    title: page.heading.text.trim(),
    body: page.body.map((slot) => slot.text.trim()).filter(Boolean),
  };
}

function photoFrom(src: string | undefined, caption: string): BrochurePhoto | undefined {
  if (!src || !allowedPhotoSrc(src)) return undefined;
  return { src, caption };
}

function collectPhotos(draft: BrochureDraft, pages: EditorPage[]) {
  const seen = new Set<string>();
  const gallery: BrochurePhoto[] = [];
  const push = (src: string | undefined, caption: string) => {
    const photo = photoFrom(src, caption);
    if (!photo || seen.has(photo.src)) return;
    seen.add(photo.src);
    gallery.push(photo);
  };
  for (const photo of draft.photos) push(photo.src, photoLabel(photo));
  for (const page of pages) {
    for (const photo of page.photos) push(photo.src, photo.caption.text.trim() || "Photo");
  }
  return gallery;
}

function pageByLayout(pages: EditorPage[], layouts: EditorPage["layout"][]) {
  return pages.find((page) => layouts.includes(page.layout) && !page.hidden);
}

/** Read-only projection of one BrochureDraft. Format views never store a second copy. */
export function brochureDocument(draft: BrochureDraft, pages: EditorPage[] = draft.pages): BrochureDocument {
  const visible = pages.filter((page) => !page.hidden);
  const cover = pageByLayout(visible, ["cover"]) ?? visible[0];
  const residence = pageByLayout(visible, ["residence", "editorial", "essay", "split"]);
  const features = pageByLayout(visible, ["features", "stats"]);
  const nearby = visible.find((page) => /near/i.test(page.kicker.text) || /near/i.test(page.heading.text));
  const gallery = collectPhotos(draft, visible);
  const coverPhoto = photoFrom(cover?.photos[0]?.src, cover?.photos[0]?.caption.text || "Cover") ?? gallery[0];
  const bleedPhoto = gallery.find((photo) => photo.src !== coverPhoto?.src) ?? coverPhoto;
  const rest = gallery.filter((photo) => photo.src !== coverPhoto?.src && photo.src !== bleedPhoto?.src);
  const story = pageText(residence);
  const nearCopy = pageText(nearby);
  const description = draft.facts.description.trim();
  const storyLines = story.body.length ? story.body : description ? [description] : [];
  const highlights = draft.facts.features.map((item) => item.trim()).filter(Boolean);
  const featureHighlights = features?.lists?.flatMap((list) => list.items.map((item) => item.text.trim()).filter(Boolean)) ?? [];
  const specs = [
    { value: realFact(draft.facts.beds), label: "Bedrooms" },
    { value: realFact(draft.facts.baths), label: "Baths" },
    { value: realFact(draft.facts.sqft), label: "Square feet" },
    { value: realFact(draft.facts.built), label: "Year built" },
  ].filter((item) => item.value);
  const title = draft.streetAddress.trim() || cover?.heading.text.trim() || "";
  const tokens = tokensForStyle(draft.style);
  return {
    title,
    city: cleanCity(draft.city) || cover?.headerMid.text.trim() || "",
    price: draft.price.trim() || cover?.price?.text.trim() || "",
    specs,
    storyEyebrow: story.eyebrow || "The residence",
    storyTitle: story.title || title,
    story: storyLines,
    highlights: highlights.length ? highlights : featureHighlights,
    nearbyEyebrow: nearCopy.eyebrow,
    nearbyTitle: nearCopy.title,
    nearbyBody: nearCopy.body.join(" "),
    photos: {
      cover: coverPhoto,
      bleed: bleedPhoto,
      duoA: rest[0] ?? bleedPhoto,
      duoB: rest[1] ?? rest[0],
      featC: rest[2] ?? rest[0],
      nearA: rest[3] ?? rest[0] ?? bleedPhoto,
      nearB: rest[4] ?? rest[1] ?? bleedPhoto,
      gallery,
    },
    company: identityName(draft.brand),
    agent: draft.brand.contactName.trim(),
    phone: draft.brand.contactPhone.trim() || draft.facts.phone.trim(),
    email: draft.brand.contactEmail.trim() || draft.facts.email.trim(),
    logoSrc: draft.brand.logoSrc && allowedPhotoSrc(draft.brand.logoSrc) ? draft.brand.logoSrc : "",
    headshotSrc: draft.brand.headshotSrc && allowedPhotoSrc(draft.brand.headshotSrc) ? draft.brand.headshotSrc : "",
    mls: realFact(draft.facts.mls),
    hoa: realFact(draft.facts.hoa),
    pricePerSqft: realFact(draft.facts.pricePerSqft),
    qrPath: draft.flipSlug ? `/b/${draft.flipSlug}` : "",
    paper: tokens.paper,
    ink: tokens.ink || draft.brand.colors.ink || "#101B3A",
    accent: tokens.accent || draft.brand.colors.accent || "#B08D4C",
    muted: tokens.small,
    heading: tokens.heading,
    body: tokens.body,
    rule: tokens.rule.replace(/^[0-9.]+px solid /, "") || "#DCD8CC",
    dark: tokens.dark,
  };
}

export function specLine(doc: BrochureDocument) {
  return doc.specs.map((item) => `${item.value} ${item.label}`).join(" · ");
}
