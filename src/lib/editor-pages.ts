import type { BrochureDraft, DraftPhoto } from "./brochure-draft";
import { cleanCity, identityName, photoLabel, realFact } from "./brochure-facts";
import { sampleBrochure } from "./demo/fixtures";

export const MAX_PAGES = 200;
export const MIN_PAGES = 1;

export type PageLayout =
  | "split"
  | "bleed"
  | "text"
  | "cover"
  | "hero"
  | "editorial"
  | "gallery"
  | "stats"
  | "plan"
  | "back"
  | "spread"
  | "residence"
  | "features"
  | "essay"
  | "duo"
  | "trio"
  | "vellum";
export type SpreadSide = "left" | "right";
export type SlotAlign = "left" | "center";
export type SlotColor = "ink" | "accent" | "muted" | "orange";
export type SlotKind = "Header" | "Kicker" | "Heading" | "Body" | "Caption" | "Stat" | "Label";

export type TextSlot = {
  text: string;
  bold: boolean;
  italic: boolean;
  align: SlotAlign;
  color: SlotColor;
  size: number;
};

export type EditorPhoto = {
  photoId: string;
  src: string;
  caption: TextSlot;
  showCaption: boolean;
  cropX: number;
  cropY: number;
  cropZoom: number;
};

export type EditorStat = {
  value: TextSlot;
  label: TextSlot;
};

export type EditorList = {
  heading: TextSlot;
  items: TextSlot[];
};

export type EditorPage = {
  id: string;
  hidden: boolean;
  layout: PageLayout;
  headerLeft: TextSlot;
  headerMid: TextSlot;
  headerRight: TextSlot;
  kicker: TextSlot;
  heading: TextSlot;
  body: TextSlot[];
  photos: EditorPhoto[];
  stats: EditorStat[];
  spreadSide?: SpreadSide;
  spreadId?: string;
  lists?: EditorList[];
  price?: TextSlot;
};

const PAGE_ID = /^[a-zA-Z0-9_-]{1,40}$/;
const PHOTO_ID = /^[a-zA-Z0-9_-]{1,80}$/;
const LISTING_PHOTO_SRC = /^\/assets\/listings\/[a-z0-9-]+\/[a-z0-9._-]+\.webp$/;
const BLOB_PHOTO_SRC = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[A-Za-z0-9._\/-]+$/;

/** Listing WebP paths and public Vercel Blob URLs only. Rejects other hosts, `@`, and `..`. */
export function allowedPhotoSrc(src: string) {
  if (!src || src.includes("..") || src.includes("@") || src.includes("\\") || src.includes("?") || src.includes("#")) {
    return false;
  }
  return LISTING_PHOTO_SRC.test(src) || BLOB_PHOTO_SRC.test(src);
}
export const PAGE_LAYOUTS: { id: PageLayout; label: string }[] = [
  { id: "cover", label: "Cover" },
  { id: "hero", label: "Full-Bleed Hero" },
  { id: "spread", label: "Photo Spread" },
  { id: "residence", label: "Residence Story" },
  { id: "features", label: "Features" },
  { id: "essay", label: "Essay" },
  { id: "duo", label: "2-up Gallery" },
  { id: "trio", label: "3-up Gallery" },
  { id: "editorial", label: "Editorial Split" },
  { id: "gallery", label: "Photo Gallery Grid" },
  { id: "stats", label: "Highlights & Stats" },
  { id: "plan", label: "Floor Plan / Site Map" },
  { id: "back", label: "Agent Back Cover" },
  { id: "split", label: "Text + photos" },
  { id: "bleed", label: "Full-bleed photo" },
  { id: "text", label: "Text only" },
  { id: "vellum", label: "Street Map" },
];
const LAYOUTS = new Set<PageLayout>(PAGE_LAYOUTS.map((item) => item.id));
const PLAN_CHAPTER = /floor\s*plan|site\s*map/i;

export function photoLimit(layout: PageLayout) {
  if (layout === "gallery") return 4;
  if (layout === "features" || layout === "trio" || layout === "back") return 3;
  if (layout === "spread" || layout === "vellum") return 1;
  return 2;
}

export function layoutChoices(page: EditorPage, pages: EditorPage[] = [], index = 0): { id: PageLayout; label: string }[] {
  if (page.layout === "cover" || page.layout === "bleed") {
    return [
      { id: "cover", label: "Cover" },
      { id: "hero", label: "Full-Bleed Hero" },
    ];
  }
  if (page.layout === "back") {
    return [{ id: "back", label: "Back Cover" }];
  }
  if (page.layout === "spread") {
    return [
      { id: "spread", label: "Spread" },
      { id: "essay", label: "Essay" },
      { id: "hero", label: "Hero" },
      { id: "residence", label: "Residence" },
    ];
  }
  const allowSpread = pages.length > 0 && canMakeSpread(pages, index);
  const interior: { id: PageLayout; label: string }[] = [
    { id: "residence", label: "Residence" },
    { id: "features", label: "Features" },
    { id: "essay", label: "Essay" },
    { id: "duo", label: "2-up" },
    { id: "trio", label: "3-up" },
    { id: "hero", label: "Hero" },
    ...(allowSpread ? [{ id: "spread" as const, label: "Spread" }] : []),
  ];
  if (page.layout === "plan") {
    return [
      { id: "plan", label: "Floor plan" },
      { id: "essay", label: "Essay" },
      { id: "hero", label: "Hero" },
    ];
  }
  const current = interior.find((item) => item.id === page.layout) ?? PAGE_LAYOUTS.find((item) => item.id === page.layout);
  const spread = allowSpread ? interior.find((item) => item.id === "spread") : undefined;
  const rest = interior.filter((item) => item.id !== page.layout && item.id !== "spread");
  return [...(current ? [current] : []), ...(spread ? [spread] : []), ...rest].slice(0, 4);
}

export function spreadPartnerIndex(pages: EditorPage[], index: number) {
  const page = pages[index];
  if (!page || page.layout !== "spread") return null;
  if (page.spreadId) {
    const partner = pages.findIndex((item, i) => i !== index && item.layout === "spread" && item.spreadId === page.spreadId);
    if (partner >= 0) return partner;
  }
  if (page.spreadSide === "left" && pages[index + 1]?.layout === "spread") return index + 1;
  if (page.spreadSide === "right" && pages[index - 1]?.layout === "spread") return index - 1;
  return null;
}

export function facingSpreadIndexes(index: number) {
  if (index <= 0) return [0] as const;
  const left = index % 2 === 1 ? index : index - 1;
  return [left, left + 1] as const;
}

export function canMakeSpread(pages: EditorPage[], index: number) {
  return spreadLayoutPair(pages, index) != null;
}

export function editorFlipbookPair(pages: EditorPage[], index: number) {
  const partner = spreadPartnerIndex(pages, index);
  if (partner != null) {
    if (pages[index]?.spreadSide === "right" || partner < index) return { left: partner, right: index };
    return { left: index, right: partner };
  }
  if (index <= 0 || !pages[index]) return { left: Math.max(0, index), right: null as number | null };
  const pair = facingSpreadIndexes(index);
  const left = pair[0] ?? index;
  const right = pair[1] != null && pages[pair[1]] ? pair[1] : null;
  if (pages[index]?.layout !== "spread") {
    const neighbor = index === left ? right : left;
    if (neighbor == null || pages[neighbor]?.layout === "spread") return { left: index, right: null };
    return { left, right };
  }
  return { left: index, right: null };
}

function spreadLayoutPair(pages: EditorPage[], index: number): [number, number] | null {
  const current = pages[index];
  if (!current || index <= 0 || index >= pages.length - 1) return null;
  if (current.layout === "cover" || current.layout === "back") return null;
  if (current.layout === "spread") {
    const partner = spreadPartnerIndex(pages, index);
    if (partner == null || partner <= 0 || partner >= pages.length - 1) return null;
    return [Math.min(index, partner), Math.max(index, partner)];
  }
  const pair = facingSpreadIndexes(index);
  const left = pair[0];
  const right = pair[1];
  if (left == null || right == null || left <= 0 || right >= pages.length - 1) return null;
  const leftPage = pages[left];
  const rightPage = pages[right];
  if (!leftPage || !rightPage) return null;
  if (leftPage.layout === "cover" || rightPage.layout === "cover" || leftPage.layout === "back" || rightPage.layout === "back") {
    return null;
  }
  if (leftPage.layout === "spread" && spreadPartnerIndex(pages, left) !== right) return null;
  if (rightPage.layout === "spread" && spreadPartnerIndex(pages, right) !== left) return null;
  return [left, right];
}

function clearSpread(page: EditorPage, layout: PageLayout = "hero"): EditorPage {
  return {
    ...page,
    layout,
    photos: page.photos.filter((photo) => photo.src).slice(0, photoLimit(layout)),
    spreadSide: undefined,
    spreadId: undefined,
  };
}

function interiorAddedPage(added: EditorPage): EditorPage {
  const layout = added.layout === "spread" || added.layout === "cover" || added.layout === "back" ? "essay" : added.layout;
  return {
    ...added,
    layout,
    photos: added.photos.filter((photo) => photo.src).slice(0, photoLimit(layout)),
    spreadSide: undefined,
    spreadId: undefined,
  };
}

function snapInsertOutsideSpread(pages: EditorPage[], insertAt: number) {
  if (insertAt > 0 && insertAt < pages.length && spreadPartnerIndex(pages, insertAt - 1) === insertAt) return insertAt + 1;
  return insertAt;
}

function normalizeSpreadPages(pages: EditorPage[]): EditorPage[] {
  const next = pages.map((page) => ({ ...page, photos: page.photos.map(clonePhoto), body: page.body.map((slot) => ({ ...slot })) }));
  const paired = new Set<number>();
  for (let i = 1; i < next.length - 1; i += 1) {
    const left = next[i];
    const right = next[i + 1];
    if (
      left?.layout === "spread" &&
      right?.layout === "spread" &&
      left.spreadSide === "left" &&
      right.spreadSide === "right" &&
      (!left.spreadId || !right.spreadId || left.spreadId === right.spreadId)
    ) {
      paired.add(i);
      paired.add(i + 1);
      i += 1;
    }
  }
  return next.map((page, i) => (page.layout === "spread" && !paired.has(i) ? clearSpread(page, "hero") : page));
}

function clonePhoto(photo: EditorPhoto): EditorPhoto {
  return { ...photo, caption: { ...photo.caption } };
}

export function applyLayoutAtomic(pages: EditorPage[], index: number, layout: PageLayout, photos: EditorPhoto[]): EditorPage[] {
  const next = pages.map((page) => ({ ...page, photos: page.photos.map(clonePhoto), body: page.body.map((slot) => ({ ...slot })) }));
  const current = next[index];
  if (!current) return pages;
  const partnerIndex = spreadPartnerIndex(next, index);
  if (layout === "spread") {
    const pair = spreadLayoutPair(next, index);
    if (!pair) return pages;
    const [leftIndex, rightIndex] = pair;
    const shot = photos[0] ?? current.photos[0];
    if (!shot?.src) return pages;
    const spreadId = current.spreadId || `spread-${leftIndex + 1}`;
    next[leftIndex] = {
      ...next[leftIndex]!,
      layout: "spread",
      spreadSide: "left",
      spreadId,
      photos: [clonePhoto(shot)],
    };
    next[rightIndex] = {
      ...next[rightIndex]!,
      layout: "spread",
      spreadSide: "right",
      spreadId,
      photos: [clonePhoto(shot)],
    };
    return next;
  }
  const limit = photoLimit(layout);
  const trimmed = photos.filter((photo) => photo.src).slice(0, limit);
  next[index] = { ...current, layout, photos: trimmed, spreadSide: undefined, spreadId: undefined };
  if (partnerIndex != null && next[partnerIndex]) {
    const partner = next[partnerIndex]!;
    next[partnerIndex] = {
      ...partner,
      layout: "essay",
      photos: partner.photos.filter((photo) => photo.src).slice(0, 1),
      spreadSide: undefined,
      spreadId: undefined,
    };
  }
  return next;
}

export function deletePageAtomic(pages: EditorPage[], index: number) {
  const partner = spreadPartnerIndex(pages, index);
  const drop = new Set([index, ...(partner != null ? [partner] : [])]);
  return pages.filter((_, i) => !drop.has(i));
}

export function duplicatePageAtomic(pages: EditorPage[], index: number, copyId: string) {
  const page = pages[index];
  if (!page) return pages;
  const partner = spreadPartnerIndex(pages, index);
  if (partner != null) {
    const left = Math.min(index, partner);
    const right = Math.max(index, partner);
    const spreadId = `${copyId}-spread`;
    const leftCopy = { ...pageAt(pages, left), id: `${copyId}-l`, spreadId, spreadSide: "left" as const };
    const rightCopy = { ...pageAt(pages, right), id: `${copyId}-r`, spreadId, spreadSide: "right" as const };
    return [...pages.slice(0, right + 1), leftCopy, rightCopy, ...pages.slice(right + 1)];
  }
  const copy = { ...page, id: copyId, photos: page.photos.map(clonePhoto) };
  return [...pages.slice(0, index + 1), copy, ...pages.slice(index + 1)];
}

export function addPageAtomic(pages: EditorPage[], index: number, added: EditorPage) {
  const partner = spreadPartnerIndex(pages, index);
  const insertAt = partner != null ? Math.max(index, partner) + 1 : index + 1;
  return [...pages.slice(0, insertAt), interiorAddedPage(added), ...pages.slice(insertAt)];
}

export function reorderPageAtomic(pages: EditorPage[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= pages.length || to >= pages.length) return pages;
  const partner = spreadPartnerIndex(pages, from);
  const moving = partner != null ? [Math.min(from, partner), Math.max(from, partner)] : [from];
  if (moving.some((i) => i <= 0 || (pages[i]?.layout === "back" && i === pages.length - 1))) return pages;
  const block = moving.map((i) => pages[i]!);
  const rest = pages.filter((_, i) => !moving.includes(i));
  const destPartner = spreadPartnerIndex(rest, Math.min(to, rest.length - 1));
  let insertAt = Math.max(0, Math.min(to, rest.length));
  if (destPartner != null) insertAt = Math.max(insertAt, destPartner + 1);
  insertAt = snapInsertOutsideSpread(rest, insertAt);
  if (insertAt === 0) insertAt = Math.min(1, rest.length);
  const lastIsBack = rest[rest.length - 1]?.layout === "back";
  if (lastIsBack && insertAt + block.length > rest.length) insertAt = Math.max(0, rest.length - block.length);
  if (block.some((page) => page.layout === "spread")) {
    if (insertAt <= 0) insertAt = 1;
    if (lastIsBack && insertAt + block.length - 1 >= rest.length) insertAt = Math.max(1, rest.length - block.length);
  }
  insertAt = snapInsertOutsideSpread(rest, insertAt);
  if (insertAt === 0 && block.some((page) => page.layout === "spread")) return pages;
  if (lastIsBack && block.some((page) => page.layout === "spread") && insertAt + block.length > rest.length - 1) return pages;
  return [...rest.slice(0, insertAt), ...block, ...rest.slice(insertAt)];
}

export function hidePageAtomic(pages: EditorPage[], index: number) {
  const partner = spreadPartnerIndex(pages, index);
  const hidden = !pages[index]?.hidden;
  return pages.map((page, i) => (i === index || i === partner ? { ...page, hidden } : page));
}

function pageAt(pages: EditorPage[], index: number): EditorPage {
  const page = pages[index]!;
  return { ...page, photos: page.photos.map(clonePhoto), body: page.body.map((slot) => ({ ...slot })) };
}

export function isPlanChapter(chapter: string) {
  return PLAN_CHAPTER.test(chapter);
}

export function planPhotoSrc(photos: { chapter: string; src?: string }[]) {
  const found = photos.find((photo) => isPlanChapter(photo.chapter) && photo.src && allowedPhotoSrc(photo.src));
  return found?.src ?? "";
}
const ALIGNS = new Set<SlotAlign>(["left", "center"]);
const COLORS = new Set<SlotColor>(["ink", "accent", "muted", "orange"]);

const LIMITS = {
  header: 80,
  kicker: 80,
  heading: 180,
  body: 800,
  list: 180,
  caption: 180,
  stat: 40,
  label: 40,
} as const;

export function emptySlot(text = "", extras: Partial<TextSlot> = {}): TextSlot {
  return {
    text,
    bold: extras.bold === true,
    italic: extras.italic === true,
    align: extras.align === "center" ? "center" : "left",
    color: extras.color && COLORS.has(extras.color) ? extras.color : "ink",
    size: clampSize(extras.size ?? 0),
  };
}

function clampSize(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-2, Math.min(2, Math.trunc(value)));
}

function clampCrop(value: unknown, fallback: number, min: number, max: number) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

/** Strip tags and control characters. Never keep markup from a contenteditable slot. */
export function cleanSlotText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const stripped = value
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (stripped.length > max) return null;
  return stripped;
}

function readSlot(value: unknown, max: number, fallback: Partial<TextSlot> = {}): TextSlot | null {
  if (typeof value === "string") {
    const text = cleanSlotText(value, max);
    if (text == null) return null;
    return emptySlot(text, fallback);
  }
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const text = cleanSlotText(row.text ?? "", max);
  if (text == null) return null;
  const align = row.align === "center" || row.align === "left" ? row.align : fallback.align ?? "left";
  const color =
    typeof row.color === "string" && COLORS.has(row.color as SlotColor)
      ? (row.color as SlotColor)
      : fallback.color ?? "ink";
  if (row.align != null && !ALIGNS.has(align)) return null;
  if (row.color != null && typeof row.color === "string" && !COLORS.has(row.color as SlotColor)) return null;
  const size = row.size == null ? fallback.size ?? 0 : Number(row.size);
  if (row.size != null && (!Number.isFinite(size) || size < -2 || size > 2)) return null;
  return {
    text,
    bold: row.bold === true,
    italic: row.italic === true,
    align,
    color,
    size: clampSize(size),
  };
}

function readPhoto(value: unknown): EditorPhoto | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const photoId = typeof row.photoId === "string" ? row.photoId.trim() : "";
  if (photoId && !PHOTO_ID.test(photoId)) return null;
  const src = typeof row.src === "string" ? row.src.trim() : "";
  if (src && !allowedPhotoSrc(src)) return null;
  const caption = readSlot(row.caption ?? "", LIMITS.caption);
  if (!caption) return null;
  return {
    photoId,
    src,
    caption,
    showCaption: row.showCaption !== false,
    cropX: clampCrop(row.cropX, 50, 0, 100),
    cropY: clampCrop(row.cropY, 50, 0, 100),
    cropZoom: clampCrop(row.cropZoom, 1, 1, 3),
  };
}

function readStat(value: unknown): EditorStat | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const statValue = readSlot(row.value ?? "", LIMITS.stat);
  const label = readSlot(row.label ?? "", LIMITS.label);
  if (!statValue || !label) return null;
  return { value: statValue, label };
}

function readPage(value: unknown): EditorPage | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = typeof row.id === "string" ? row.id.trim() : "";
  if (!PAGE_ID.test(id)) return null;
  const layout = row.layout;
  if (typeof layout !== "string" || !LAYOUTS.has(layout as PageLayout)) return null;
  const pageLayout = layout as PageLayout;
  const headerLeft = readSlot(row.headerLeft ?? "", LIMITS.header);
  const headerMid = readSlot(row.headerMid ?? "", LIMITS.header);
  const headerRight = readSlot(row.headerRight ?? "", LIMITS.header);
  const kicker = readSlot(row.kicker ?? "", LIMITS.kicker, { color: "accent" });
  const heading = readSlot(row.heading ?? "", LIMITS.heading);
  if (!headerLeft || !headerMid || !headerRight || !kicker || !heading) return null;
  if (!Array.isArray(row.body) || row.body.length > 8) return null;
  const body: TextSlot[] = [];
  for (const item of row.body) {
    const slot = readSlot(item, LIMITS.body);
    if (!slot) return null;
    body.push(slot);
  }
  if (!Array.isArray(row.photos) || row.photos.length > photoLimit(pageLayout)) return null;
  const photos: EditorPhoto[] = [];
  for (const item of row.photos) {
    const photo = readPhoto(item);
    if (!photo) return null;
    photos.push(photo);
  }
  if (!Array.isArray(row.stats) || row.stats.length > 5) return null;
  const stats: EditorStat[] = [];
  for (const item of row.stats) {
    const stat = readStat(item);
    if (!stat) return null;
    stats.push(stat);
  }
  const page: EditorPage = {
    id,
    hidden: row.hidden === true,
    layout: pageLayout,
    headerLeft,
    headerMid,
    headerRight,
    kicker,
    heading,
    body,
    photos,
    stats,
  };
  if (row.spreadSide === "left" || row.spreadSide === "right") page.spreadSide = row.spreadSide;
  if (typeof row.spreadId === "string" && PAGE_ID.test(row.spreadId.trim())) page.spreadId = row.spreadId.trim();
  if (row.price != null) {
    const price = readSlot(row.price, LIMITS.heading, { color: "accent" });
    if (!price) return null;
    page.price = price;
  }
  if (row.lists != null) {
    if (!Array.isArray(row.lists) || row.lists.length > 3) return null;
    const lists: EditorList[] = [];
    for (const item of row.lists) {
      if (!item || typeof item !== "object") return null;
      const list = item as Record<string, unknown>;
      const headingSlot = readSlot(list.heading ?? "", LIMITS.kicker, { color: "accent" });
      if (!headingSlot || !Array.isArray(list.items) || list.items.length > 8) return null;
      const items: TextSlot[] = [];
      for (const entry of list.items) {
        const slot = readSlot(entry, LIMITS.list);
        if (!slot) return null;
        items.push(slot);
      }
      lists.push({ heading: headingSlot, items });
    }
    page.lists = lists;
  }
  return page;
}

/** Strict PATCH reader. Malformed pages return null so the route can answer 400. */
export function readPages(value: unknown): EditorPage[] | null {
  if (!Array.isArray(value)) return null;
  if (value.length < MIN_PAGES || value.length > MAX_PAGES) return null;
  const pages: EditorPage[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const page = readPage(item);
    if (!page || seen.has(page.id)) return null;
    seen.add(page.id);
    pages.push(page);
  }
  return normalizeSpreadPages(pages);
}

/** Stored rows are cleaned on read so a bad document never reaches the canvas as HTML. */
export function pagesFromStored(value: unknown): EditorPage[] {
  if (!Array.isArray(value) || value.length === 0) return [];
  return readPages(value.slice(0, MAX_PAGES)) ?? [];
}

function listingPhotos(draft: BrochureDraft) {
  return draft.photos.filter((photo) => !isPlanChapter(photo.chapter) && photo.src && allowedPhotoSrc(photo.src));
}

function editorPhoto(photo: DraftPhoto, caption: string, showCaption: boolean): EditorPhoto {
  return {
    photoId: photo.id,
    src: photo.src && allowedPhotoSrc(photo.src) ? photo.src : "",
    caption: emptySlot(caption),
    showCaption,
    cropX: 50,
    cropY: 50,
    cropZoom: 1,
  };
}

function pageChrome(identity: string, mid: string, address: string) {
  return {
    headerLeft: emptySlot(identity),
    headerMid: emptySlot(mid),
    headerRight: emptySlot(address),
  };
}

function takePhotos(unused: DraftPhoto[], count: number) {
  return { taken: unused.slice(0, count), rest: unused.slice(count) };
}

function descriptionParts(description: string) {
  return description
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((part) => emptySlot(part));
}

function featureLists(features: string[]): EditorList[] {
  const items = features.map((item) => item.trim()).filter(Boolean).slice(0, 24);
  if (!items.length) return [];
  const columns: EditorList[] = [
    { heading: emptySlot("Layout", { color: "accent" }), items: [] },
    { heading: emptySlot("The home", { color: "accent" }), items: [] },
    { heading: emptySlot("Notes", { color: "accent" }), items: [] },
  ];
  items.forEach((item, index) => {
    columns[index % 3]!.items.push(emptySlot(item));
  });
  return columns.filter((column) => column.items.length);
}

function interiorPage(
  id: string,
  layout: PageLayout,
  identity: string,
  mid: string,
  address: string,
  extras: Partial<EditorPage>,
): EditorPage {
  return {
    id,
    hidden: false,
    layout,
    ...pageChrome(identity, mid, address),
    kicker: emptySlot(mid, { color: "accent" }),
    heading: emptySlot(address),
    body: [],
    photos: [],
    stats: [],
    ...extras,
  };
}

function spreadPages(photo: DraftPhoto, identity: string, address: string, city: string, n: number): EditorPage[] {
  const spreadId = `spread-${n}`;
  const shot = editorPhoto(photo, photoLabel(photo), false);
  return [
    {
      ...interiorPage(`${spreadId}-l`, "spread", identity, city, address, {
        heading: emptySlot(photoLabel(photo)),
        photos: [shot],
      }),
      spreadSide: "left",
      spreadId,
    },
    {
      ...interiorPage(`${spreadId}-r`, "spread", identity, city, address, {
        kicker: emptySlot(city, { color: "accent" }),
        heading: emptySlot(photoLabel(photo)),
        photos: [{ ...shot }],
      }),
      spreadSide: "right",
      spreadId,
    },
  ];
}

export function pagesFromDraft(draft: BrochureDraft): EditorPage[] {
  const identity = identityName(draft.brand);
  const address = draft.streetAddress.trim();
  const city = cleanCity(draft.city);
  const photos = listingPhotos(draft);
  const cover = photos.find((photo) => photo.cover) ?? photos[0];
  let unused = photos.filter((photo) => photo.id !== cover?.id);
  const stats = draftStats(draft);
  const pages: EditorPage[] = [
    {
      id: "cover",
      hidden: false,
      layout: "cover",
      ...pageChrome(identity, city, address),
      kicker: emptySlot(city, { color: "accent" }),
      heading: emptySlot(address),
      body: descriptionParts(draft.facts.description).slice(0, 2),
      photos: cover ? [editorPhoto(cover, photoLabel(cover), false)] : [],
      stats: stats.slice(0, 4),
      price: emptySlot(draft.price, { color: "accent" }),
    },
  ];

  const pushSpread = () => {
    if (pages.length % 2 !== 1 || !unused.length || pages.length >= MAX_PAGES - 2) return false;
    const photo = unused[0]!;
    unused = unused.slice(1);
    pages.push(...spreadPages(photo, identity, address, city, pages.length));
    return true;
  };

  pushSpread();

  if ((draft.facts.description.trim() || stats.length) && pages.length < MAX_PAGES - 1) {
    const taken = takePhotos(unused, Math.min(2, unused.length));
    unused = taken.rest;
    pages.push(
      interiorPage("residence", taken.taken.length ? "residence" : "text", identity, "The residence", address, {
        heading: emptySlot(address),
        body: descriptionParts(draft.facts.description),
        photos: taken.taken.map((photo) => editorPhoto(photo, photoLabel(photo), true)),
        stats,
      }),
    );
  }

  if (draft.facts.features.length && pages.length < MAX_PAGES - 1) {
    const taken = takePhotos(unused, Math.min(3, unused.length));
    unused = taken.rest;
    pages.push(
      interiorPage("features", taken.taken.length ? "features" : "text", identity, "The home", address, {
        heading: emptySlot(address),
        photos: taken.taken.map((photo) => editorPhoto(photo, photoLabel(photo), true)),
        lists: featureLists(draft.facts.features),
        body: [emptySlot(`Listed by ${identity}`)].filter((slot) => slot.text && identity),
      }),
    );
  }

  pushSpread();

  let gallery = 1;
  while (unused.length && pages.length < MAX_PAGES - 2) {
    if (pages.length % 2 === 1 && unused.length >= 3) {
      pushSpread();
      continue;
    }
    if (unused.length >= 3 && pages.length < MAX_PAGES - 1) {
      const taken = takePhotos(unused, 3);
      unused = taken.rest;
      pages.push(
        interiorPage(`trio-${gallery}`, "trio", identity, photoLabel(taken.taken[0]!), address, {
          heading: emptySlot(photoLabel(taken.taken[0]!)),
          photos: taken.taken.map((photo) => editorPhoto(photo, photoLabel(photo), true)),
        }),
      );
      gallery += 1;
      continue;
    }
    if (unused.length >= 2 && pages.length < MAX_PAGES - 1) {
      const taken = takePhotos(unused, 2);
      unused = taken.rest;
      pages.push(
        interiorPage(`duo-${gallery}`, "duo", identity, photoLabel(taken.taken[0]!), address, {
          heading: emptySlot(photoLabel(taken.taken[0]!)),
          photos: taken.taken.map((photo) => editorPhoto(photo, photoLabel(photo), true)),
        }),
      );
      gallery += 1;
      continue;
    }
    const photo = unused[0]!;
    unused = unused.slice(1);
    const lastPhoto = unused.length === 0;
    pages.push(
      interiorPage(lastPhoto ? "hero" : `essay-${gallery}`, lastPhoto ? "hero" : "essay", identity, photoLabel(photo), address, {
        heading: emptySlot(photoLabel(photo)),
        body: lastPhoto ? [] : descriptionParts(draft.facts.description).slice(0, 1),
        photos: [editorPhoto(photo, photoLabel(photo), !lastPhoto)],
      }),
    );
    gallery += 1;
  }

  const planSrc = planPhotoSrc(draft.photos);
  if (planSrc && pages.length < MAX_PAGES - 1) {
    pages.push(planPage(planSrc, identity, address));
  }
  if (unused.length && (address || city) && pages.length < MAX_PAGES - 1) {
    const photo = unused[0]!;
    unused = unused.slice(1);
    pages.push(
      interiorPage("vellum", "vellum", identity, city || "Street map", address, {
        kicker: emptySlot(city, { color: "accent" }),
        heading: emptySlot(address || city),
        body: descriptionParts(draft.facts.description).slice(0, 1),
        photos: [editorPhoto(photo, photoLabel(photo), true)],
      }),
    );
  }
  if (pages.length < MAX_PAGES) {
    const strip = unused[0] ?? cover;
    pages.push(backPage(draft, identity, address, strip));
  }
  return pages.slice(0, MAX_PAGES);
}

function planPage(src: string, company: string, address: string): EditorPage {
  return {
    id: "plan",
    hidden: false,
    layout: "plan",
    ...pageChrome(company, "Floor plan", address),
    kicker: emptySlot("Floor plan", { color: "accent" }),
    heading: emptySlot("Floor plan / site map"),
    body: [],
    photos: [
      {
        photoId: "plan",
        src,
        caption: emptySlot("Floor plan"),
        showCaption: true,
        cropX: 50,
        cropY: 50,
        cropZoom: 1,
      },
    ],
    stats: [],
  };
}

function backPage(draft: BrochureDraft, identity: string, address: string, strip?: DraftPhoto): EditorPage {
  const name = draft.brand.contactName.trim() || identity;
  const lines = [draft.brand.companyName, draft.brand.contactPhone, draft.brand.contactEmail, draft.facts.phone, draft.facts.email]
    .map((value) => value.trim())
    .filter(Boolean);
  const photos: EditorPhoto[] = [];
  if (strip) photos.push(editorPhoto(strip, photoLabel(strip), true));
  const headshot = draft.brand.headshotSrc && allowedPhotoSrc(draft.brand.headshotSrc) ? draft.brand.headshotSrc : "";
  const logo = draft.brand.logoSrc && allowedPhotoSrc(draft.brand.logoSrc) ? draft.brand.logoSrc : "";
  if (headshot) {
    photos.push({
      photoId: "headshot",
      src: headshot,
      caption: emptySlot(name),
      showCaption: false,
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
    });
  }
  if (logo && photos.length < 3) {
    photos.push({
      photoId: "logo",
      src: logo,
      caption: emptySlot(draft.brand.companyName),
      showCaption: false,
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
    });
  }
  return {
    id: "back",
    hidden: false,
    layout: "back",
    ...pageChrome(identity, "Next step", address),
    kicker: emptySlot("Next step", { color: "accent" }),
    heading: emptySlot("See it in person."),
    body: [emptySlot(name), ...lines.map((line) => emptySlot(line))].filter((slot) => slot.text),
    photos,
    stats: draftStats(draft),
  };
}

function draftStats(draft: BrochureDraft): EditorStat[] {
  const rows: [string, string][] = [
    [realFact(draft.facts.beds), "Bedrooms"],
    [realFact(draft.facts.baths), "Baths"],
    [realFact(draft.facts.sqft), "Square feet"],
    [realFact(draft.facts.built), "Built"],
    [realFact(draft.facts.pricePerSqft), "Per sq ft"],
  ];
  return rows
    .filter(([value]) => value)
    .map(([value, label]) => ({ value: emptySlot(value), label: emptySlot(label) }));
}

const SAMPLE_PHOTOS = [
  { id: "living", name: "Living room", file: "living.webp" },
  { id: "living-2", name: "Living room", file: "living-2.webp" },
  { id: "chair", name: "The residence", file: "chair.webp" },
  { id: "kitchen", name: "Kitchen", file: "kitchen.webp" },
  { id: "den", name: "Den", file: "den.webp" },
  { id: "primary-sunset", name: "Primary bedroom", file: "primary-sunset.webp" },
  { id: "primary", name: "Primary bedroom", file: "primary.webp" },
  { id: "bath", name: "Primary bath", file: "bath.webp" },
  { id: "tub", name: "Bath", file: "tub.webp" },
  { id: "bedroom", name: "Bedroom", file: "bedroom.webp" },
  { id: "twins", name: "Bedroom", file: "twins.webp" },
  { id: "balcony", name: "Balcony", file: "balcony.webp" },
  { id: "marina", name: "Lake Park Harbor Marina", file: "marina.webp" },
  { id: "pools", name: "Community pools", file: "pools.webp" },
  { id: "rooftop", name: "Rooftop pool", file: "rooftop.webp" },
  { id: "water", name: "Water view", file: "water.webp" },
] as const;

export function samplePhotoChoices() {
  return SAMPLE_PHOTOS.map((photo) => ({
    id: photo.id,
    name: photo.name,
    src: `/assets/listings/lake-shore-1008/${photo.file}`,
  }));
}

function samplePhoto(id: string, caption: string): EditorPhoto {
  const found = SAMPLE_PHOTOS.find((photo) => photo.id === id) ?? SAMPLE_PHOTOS[0];
  return {
    photoId: found.id,
    src: `/assets/listings/lake-shore-1008/${found.file}`,
    caption: emptySlot(caption),
    showCaption: true,
    cropX: 50,
    cropY: 50,
    cropZoom: 1,
  };
}

function sampleSpread(id: string, photoId: string, caption: string, city: string, address: string, company: string): EditorPage[] {
  const shot = samplePhoto(photoId, caption);
  return [
    {
      id: `${id}-l`,
      hidden: false,
      layout: "spread",
      spreadSide: "left",
      spreadId: id,
      headerLeft: emptySlot(company),
      headerMid: emptySlot(city),
      headerRight: emptySlot(address),
      kicker: emptySlot(city, { color: "accent" }),
      heading: emptySlot(caption),
      body: [],
      photos: [shot],
      stats: [],
    },
    {
      id: `${id}-r`,
      hidden: false,
      layout: "spread",
      spreadSide: "right",
      spreadId: id,
      headerLeft: emptySlot(company),
      headerMid: emptySlot(city),
      headerRight: emptySlot(address),
      kicker: emptySlot(city, { color: "accent" }),
      heading: emptySlot(caption),
      body: [],
      photos: [{ ...shot }],
      stats: [],
    },
  ];
}

/** Keyless CI sample. Fifteen pages, matching the public Lake Shore book. Not stored. */
export function sampleEditorPages(): EditorPage[] {
  const address = sampleBrochure.address;
  const city = sampleBrochure.city;
  const company = "Active Life Properties";
  return [
    {
      id: "p1",
      hidden: false,
      layout: "cover",
      headerLeft: emptySlot(company),
      headerMid: emptySlot(city),
      headerRight: emptySlot(address),
      kicker: emptySlot(sampleBrochure.coverKicker, { color: "accent" }),
      heading: emptySlot(address),
      body: [emptySlot("3 bedrooms plus a den, 3 full baths and 1 half bath, 2,232 square feet, built in 2025.")],
      photos: [samplePhoto("living", "Living room")],
      stats: [
        { value: emptySlot("3 + den"), label: emptySlot("Bedrooms") },
        { value: emptySlot("3 + ½"), label: emptySlot("Baths") },
        { value: emptySlot("2,232"), label: emptySlot("Square feet") },
        { value: emptySlot("2025"), label: emptySlot("Built") },
      ],
      price: emptySlot(sampleBrochure.price, { color: "accent" }),
    },
    ...sampleSpread("s1", "balcony", "Balcony with chairs", city, address, company),
    {
      id: "p4",
      hidden: false,
      layout: "residence",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The residence"),
      headerRight: emptySlot(address),
      kicker: emptySlot("The residence", { color: "accent" }),
      heading: emptySlot("The water is on the balcony."),
      body: [
        emptySlot("3 bedrooms plus a den, 3 full baths and 1 half bath, 2,232 square feet, built in 2025."),
        emptySlot(
          "Miele appliances, motorized shades and the custom primary closet stay with the residence. Furniture is negotiable and is not in the price.",
        ),
      ],
      photos: [samplePhoto("chair", "The residence"), samplePhoto("marina", "Lake Park Harbor Marina")],
      stats: [
        { value: emptySlot("3 + den"), label: emptySlot("Bedrooms") },
        { value: emptySlot("3 + ½"), label: emptySlot("Baths") },
        { value: emptySlot("2,232"), label: emptySlot("Square feet") },
        { value: emptySlot("2025"), label: emptySlot("Built") },
        { value: emptySlot("$849"), label: emptySlot("Per sq ft") },
      ],
    },
    {
      id: "p5",
      hidden: false,
      layout: "features",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The home"),
      headerRight: emptySlot(address),
      kicker: emptySlot("The home", { color: "accent" }),
      heading: emptySlot(address),
      body: [emptySlot("Listed by Active Life Properties")],
      photos: [samplePhoto("kitchen", "Kitchen"), samplePhoto("den", "Den"), samplePhoto("primary", "Primary bedroom")],
      stats: [],
      lists: [
        { heading: emptySlot("Layout", { color: "accent" }), items: [emptySlot("3 bedrooms plus a den"), emptySlot("Balcony facing the marina")] },
        { heading: emptySlot("The home", { color: "accent" }), items: [emptySlot("Miele appliances"), emptySlot("Motorized shades")] },
        { heading: emptySlot("Notes", { color: "accent" }), items: [emptySlot("Furniture is negotiable")] },
      ],
    },
    ...sampleSpread("s2", "water", "Water view", city, address, company),
    {
      id: "p8",
      hidden: false,
      layout: "essay",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The living room"),
      headerRight: emptySlot(address),
      kicker: emptySlot("Nautilus 220", { color: "accent" }),
      heading: emptySlot("Another look toward the water."),
      body: [emptySlot("South Building residence 1008. The water is on the balcony.")],
      photos: [samplePhoto("living-2", "Living room")],
      stats: [],
    },
    {
      id: "p9",
      hidden: false,
      layout: "trio",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The bedrooms"),
      headerRight: emptySlot(address),
      kicker: emptySlot("Three bedrooms, plus a den", { color: "accent" }),
      heading: emptySlot("Primary, and two more."),
      body: [],
      photos: [samplePhoto("primary-sunset", "Primary bedroom"), samplePhoto("bedroom", "Bedroom"), samplePhoto("twins", "Bedroom")],
      stats: [],
    },
    ...sampleSpread("s3", "marina", "Lake Park Harbor Marina", city, address, company),
    {
      id: "p12",
      hidden: false,
      layout: "trio",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The baths"),
      headerRight: emptySlot(address),
      kicker: emptySlot("Three full, one half", { color: "accent" }),
      heading: emptySlot("Primary bath, and the den."),
      body: [],
      photos: [samplePhoto("den", "Den"), samplePhoto("bath", "Primary bath"), samplePhoto("tub", "Bath")],
      stats: [],
    },
    {
      id: "p13",
      hidden: false,
      layout: "hero",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The community"),
      headerRight: emptySlot(address),
      kicker: emptySlot("The community", { color: "accent" }),
      heading: emptySlot("Pools between the towers."),
      body: [],
      photos: [samplePhoto("pools", "Community pools")],
      stats: [],
    },
    {
      id: "p14",
      hidden: false,
      layout: "essay",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("The residence"),
      headerRight: emptySlot(address),
      kicker: emptySlot("Negotiable", { color: "accent" }),
      heading: emptySlot("Furniture is not in the price."),
      body: [emptySlot("Furniture is negotiable. Dockage, the boat club, and charters are arranged separately.")],
      photos: [samplePhoto("rooftop", "Rooftop pool")],
      stats: [],
    },
    {
      id: "p15",
      hidden: false,
      layout: "back",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("Next step"),
      headerRight: emptySlot(address),
      kicker: emptySlot("Next step", { color: "accent" }),
      heading: emptySlot("See it in person."),
      body: [emptySlot("Matthew Pfohl"), emptySlot("Active Life Properties")],
      photos: [samplePhoto("living", "Living room")],
      stats: [
        { value: emptySlot("3 + den"), label: emptySlot("Bedrooms") },
        { value: emptySlot("3 + ½"), label: emptySlot("Baths") },
        { value: emptySlot("2,232"), label: emptySlot("Square feet") },
      ],
    },
  ];
}

export function sampleEditorDraft(): BrochureDraft {
  return {
    id: "local",
    streetAddress: sampleBrochure.address,
    city: sampleBrochure.city,
    price: sampleBrochure.price,
    kind: "draft-local",
    status: "live",
    sourceKind: "sample",
    sourceUrl: "",
    rightsConfirmed: true,
    facts: {
      beds: "3 + den",
      baths: "3 + ½",
      sqft: "2,232",
      built: "2025",
      pricePerSqft: "$849",
      hoa: "",
      mls: "B26102093",
      parking: "",
      openHouse: "",
      description: "3 bedrooms plus a den, 3 full baths and 1 half bath, 2,232 square feet, built in 2025.",
      features: [],
      phone: "",
      email: "",
      license: "",
    },
    photos: SAMPLE_PHOTOS.map((photo, index) => ({
      id: photo.id,
      name: photo.name,
      chapter: photo.name,
      cover: index === 0,
    })),
    brand: {
      companyName: "Active Life Properties",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      logoSrc: "",
      headshotSrc: "",
      colors: { paper: "#FBFAF7", ink: "#101B3A", accent: "#B08D4C", muted: "#5E6B66" },
    },
    style: {
      layout: "wide",
      format: "flipbook",
      design: "classic",
      pack: "classic",
      theater: true,
      links: true,
      wide: true,
      chapters: true,
      readingLight: true,
      dragTurn: true,
      photoMotion: true,
      matchingPdf: true,
    },
    pages: sampleEditorPages(),
    flipSlug: null,
  };
}

export function resolveEditorPages(draft: BrochureDraft): EditorPage[] {
  if (draft.pages.length) return draft.pages;
  if (draft.id === "local") return sampleEditorPages();
  return pagesFromDraft(draft);
}
