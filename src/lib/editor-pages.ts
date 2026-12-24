import type { BrochureDraft, DraftPhoto } from "./brochure-draft";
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
  | "back";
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
  { id: "editorial", label: "Editorial Split" },
  { id: "gallery", label: "Photo Gallery Grid" },
  { id: "stats", label: "Highlights & Stats" },
  { id: "plan", label: "Floor Plan / Site Map" },
  { id: "back", label: "Agent Back Cover" },
  { id: "split", label: "Text + photos" },
  { id: "bleed", label: "Full-bleed photo" },
  { id: "text", label: "Text only" },
];
const LAYOUTS = new Set<PageLayout>(PAGE_LAYOUTS.map((item) => item.id));
const PLAN_CHAPTER = /floor\s*plan|site\s*map/i;

export function photoLimit(layout: PageLayout) {
  return layout === "gallery" ? 4 : 2;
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
  if (!Array.isArray(row.body) || row.body.length > 6) return null;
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
  return {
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
  return pages;
}

/** Stored rows are cleaned on read so a bad document never reaches the canvas as HTML. */
export function pagesFromStored(value: unknown): EditorPage[] {
  if (!Array.isArray(value) || value.length === 0) return [];
  return readPages(value.slice(0, MAX_PAGES)) ?? [];
}

export function pagesFromDraft(draft: BrochureDraft): EditorPage[] {
  const company = draft.brand.companyName || "Brochure";
  const address = draft.streetAddress || "Untitled draft";
  const pages: EditorPage[] = [
    {
      id: "cover",
      hidden: false,
      layout: "cover",
      headerLeft: emptySlot(company),
      headerMid: emptySlot(draft.city),
      headerRight: emptySlot(address),
      kicker: emptySlot(draft.city, { color: "accent" }),
      heading: emptySlot(address),
      body: [emptySlot(draft.facts.description), emptySlot(draft.price)].filter((slot) => slot.text),
      photos: coverPhoto(draft),
      stats: [],
    },
  ];
  const photos = draft.photos.filter((photo) => !isPlanChapter(photo.chapter)).slice(0, MAX_PAGES - 1);
  for (const [index, photo] of photos.entries()) {
    pages.push(photoPage(photo, index + 2, company, address, draft));
  }
  if (pages.length === 1 && (draft.facts.beds || draft.facts.baths || draft.facts.sqft)) {
    pages.push(factsPage(draft, company, address));
  }
  const planSrc = planPhotoSrc(draft.photos);
  if (planSrc && pages.length < MAX_PAGES) {
    pages.push(planPage(planSrc, company, address));
  }
  return pages.slice(0, MAX_PAGES);
}

function coverPhoto(draft: BrochureDraft): EditorPhoto[] {
  const photo = draft.photos.find((item) => item.cover && item.src && allowedPhotoSrc(item.src) && !isPlanChapter(item.chapter));
  if (!photo?.src) return [];
  return [
    {
      photoId: photo.id,
      src: photo.src,
      caption: emptySlot(photo.name),
      showCaption: false,
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
    },
  ];
}

function planPage(src: string, company: string, address: string): EditorPage {
  return {
    id: "plan",
    hidden: false,
    layout: "plan",
    headerLeft: emptySlot(company),
    headerMid: emptySlot("Floor plan"),
    headerRight: emptySlot(address),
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

function photoPage(
  photo: DraftPhoto,
  n: number,
  company: string,
  address: string,
  draft: BrochureDraft,
): EditorPage {
  return {
    id: `photo-${photo.id}`.slice(0, 40),
    hidden: false,
    layout: "bleed",
    headerLeft: emptySlot(company),
    headerMid: emptySlot(photo.chapter),
    headerRight: emptySlot(address),
    kicker: emptySlot(photo.chapter, { color: "accent" }),
    heading: emptySlot(photo.name),
    body: [],
    photos: [
      {
        photoId: photo.id,
        src: photo.src && allowedPhotoSrc(photo.src) ? photo.src : "",
        caption: emptySlot(photo.name),
        showCaption: true,
        cropX: 50,
        cropY: 50,
        cropZoom: 1,
      },
    ],
    stats: n === 2 ? draftStats(draft) : [],
  };
}

function factsPage(draft: BrochureDraft, company: string, address: string): EditorPage {
  return {
    id: "facts",
    hidden: false,
    layout: "split",
    headerLeft: emptySlot(company),
    headerMid: emptySlot("The residence"),
    headerRight: emptySlot(address),
    kicker: emptySlot("The residence", { color: "accent" }),
    heading: emptySlot(address),
    body: [emptySlot(draft.facts.description)].filter((slot) => slot.text),
    photos: [],
    stats: draftStats(draft),
  };
}

function draftStats(draft: BrochureDraft): EditorStat[] {
  const rows: [string, string][] = [
    [draft.facts.beds, "Bedrooms"],
    [draft.facts.baths, "Baths"],
    [draft.facts.sqft, "Square feet"],
    [draft.facts.built, "Built"],
    [draft.facts.pricePerSqft, "Per sq ft"],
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

/** Keyless CI sample. Fifteen pages, matching the public Lake Shore book. Not stored. */
export function sampleEditorPages(): EditorPage[] {
  const address = sampleBrochure.address;
  const company = "Active Life Properties";
  const pages: EditorPage[] = [
    {
      id: "p1",
      hidden: false,
      layout: "bleed",
      headerLeft: emptySlot(company),
      headerMid: emptySlot("Cover"),
      headerRight: emptySlot(address),
      kicker: emptySlot(sampleBrochure.coverKicker, { color: "accent" }),
      heading: emptySlot(address),
      body: [emptySlot(sampleBrochure.price)],
      photos: [samplePhoto("living", "Living room")],
      stats: [],
    },
  ];
  for (let n = 2; n <= 15; n += 1) {
    if (n === 6) {
      pages.push({
        id: "p6",
        hidden: false,
        layout: "split",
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
        photos: [samplePhoto("balcony", "Balcony with chairs"), samplePhoto("marina", "Lake Park Harbor Marina")],
        stats: [
          { value: emptySlot("3 + den"), label: emptySlot("Bedrooms") },
          { value: emptySlot("3 + ½"), label: emptySlot("Baths") },
          { value: emptySlot("2,232"), label: emptySlot("Square feet") },
          { value: emptySlot("2025"), label: emptySlot("Built") },
          { value: emptySlot("$849"), label: emptySlot("Per sq ft") },
        ],
      });
      continue;
    }
    const photo = SAMPLE_PHOTOS[(n - 2) % SAMPLE_PHOTOS.length];
    pages.push({
      id: `p${n}`,
      hidden: false,
      layout: n % 3 === 0 ? "text" : "bleed",
      headerLeft: emptySlot(company),
      headerMid: emptySlot(photo.name),
      headerRight: emptySlot(address),
      kicker: emptySlot(photo.name, { color: "accent" }),
      heading: emptySlot(photo.name),
      body: n % 3 === 0 ? [emptySlot(sampleBrochure.city)] : [],
      photos: [samplePhoto(photo.id, photo.name)],
      stats: [],
    });
  }
  return pages;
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
      colors: { paper: "#FBFAF7", ink: "#101B3A", accent: "#B08D4C", muted: "#5E6B66" },
    },
    style: {
      layout: "wide",
      format: "flipbook",
      design: "editorial",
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
