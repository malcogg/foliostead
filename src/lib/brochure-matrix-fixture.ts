import { emptyFacts, type BrochureDraft } from "./brochure-draft";
import { emptySlot, type EditorPage, type PageLayout } from "./editor-pages";

const PHOTO = {
  living: "/assets/listings/lake-shore-1008/living.webp",
  kitchen: "/assets/listings/lake-shore-1008/kitchen.webp",
  balcony: "/assets/listings/lake-shore-1008/balcony.webp",
  marina: "/assets/listings/lake-shore-1008/marina.webp",
  bath: "/assets/listings/lake-shore-1008/bath.webp",
  water: "/assets/listings/lake-shore-1008/water.webp",
} as const;

function photo(id: string, src: string, caption: string) {
  return {
    photoId: id,
    src,
    caption: emptySlot(caption),
    showCaption: true,
    cropX: 50,
    cropY: 50,
    cropZoom: 1,
  };
}

function page(id: string, layout: PageLayout, extras: Partial<EditorPage> = {}): EditorPage {
  return {
    id,
    hidden: false,
    layout,
    headerLeft: emptySlot("Active Life Properties"),
    headerMid: emptySlot("Lake Park"),
    headerRight: emptySlot("220 Lake Shore DR #1008"),
    kicker: emptySlot("Lake Park, Florida", { color: "accent" }),
    heading: emptySlot("220 Lake Shore DR #1008"),
    body: [emptySlot("3 bedrooms plus a den, 2,232 square feet, built in 2025.")],
    photos: [],
    stats: [],
    ...extras,
  };
}

export const MATRIX_LAYOUTS: PageLayout[] = [
  "cover",
  "hero",
  "editorial",
  "gallery",
  "stats",
  "plan",
  "back",
  "split",
  "bleed",
  "text",
  "vellum",
];

export function matrixPages(brandImages: boolean): EditorPage[] {
  return [
    page("cover", "cover", {
      heading: emptySlot("Cover panel"),
      photos: [photo("living", PHOTO.living, "Living room")],
    }),
    page("hero", "hero", { photos: [photo("water", PHOTO.water, "Water view")] }),
    page("editorial", "editorial", { photos: [photo("kitchen", PHOTO.kitchen, "Kitchen")] }),
    page("gallery", "gallery", {
      photos: [
        photo("living", PHOTO.living, "Living room"),
        photo("kitchen", PHOTO.kitchen, "Kitchen"),
        photo("balcony", PHOTO.balcony, "Balcony"),
        photo("marina", PHOTO.marina, "Marina"),
      ],
    }),
    page("stats", "stats", {
      stats: [
        { value: emptySlot("3 + den"), label: emptySlot("Bedrooms") },
        { value: emptySlot("3 + ½"), label: emptySlot("Baths") },
        { value: emptySlot("2,232"), label: emptySlot("Square feet") },
      ],
    }),
    page("plan", "plan", { photos: [photo("plan", PHOTO.water, "Site map")] }),
    page("back", "back", {
      heading: emptySlot("Matthew Pfohl"),
      body: [emptySlot("Active Life Properties"), emptySlot("561.529.0054"), emptySlot("mpfohl@activelifeproperties.com")],
      photos: brandImages
        ? [photo("headshot", PHOTO.living, "Matthew Pfohl"), photo("logo", PHOTO.kitchen, "Active Life Properties")]
        : [],
    }),
    page("split", "split", {
      photos: [photo("balcony", PHOTO.balcony, "Balcony"), photo("marina", PHOTO.marina, "Marina")],
    }),
    page("bleed", "bleed", { photos: [photo("bath", PHOTO.bath, "Primary bath")] }),
    page("text", "text", { photos: [] }),
    page("vellum", "vellum", {
      heading: emptySlot("220 Lake Shore DR #1008"),
      photos: [photo("water", PHOTO.water, "Water view")],
    }),
  ];
}

export function matrixDraft(
  format: BrochureDraft["style"]["format"],
  design: BrochureDraft["style"]["design"],
  brandImages = true,
): BrochureDraft {
  return {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    streetAddress: "220 Lake Shore DR #1008",
    city: "Lake Park, FL",
    price: "$1,895,000",
    kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    status: "live",
    sourceKind: "manual",
    sourceUrl: "",
    rightsConfirmed: true,
    facts: { ...emptyFacts, description: "3 bedrooms plus a den, 2,232 square feet, built in 2025." },
    photos: [
      { id: "living", name: "Living room", chapter: "Arrival / Cover", cover: true, src: PHOTO.living },
      { id: "kitchen", name: "Kitchen", chapter: "Kitchen", cover: false, src: PHOTO.kitchen },
      { id: "balcony", name: "Balcony", chapter: "Balcony", cover: false, src: PHOTO.balcony },
      { id: "water", name: "Water view", chapter: "Floor plan", cover: false, src: PHOTO.water },
    ],
    brand: {
      companyName: "Active Life Properties",
      contactName: "Matthew Pfohl",
      contactPhone: "561.529.0054",
      contactEmail: "mpfohl@activelifeproperties.com",
      logoSrc: brandImages ? PHOTO.kitchen : "",
      headshotSrc: brandImages ? PHOTO.living : "",
      colors: { paper: "#FBFAF7", ink: "#101B3A", accent: "#B08D4C", muted: "#5E6B66" },
    },
    style: {
      layout: "portrait",
      format,
      design,
      pack: design === "classic" || design === "flagship" || design === "forma" || design === "gallery" || design === "heritage" ? design : undefined,
      theater: true,
      links: true,
      wide: false,
      chapters: true,
      readingLight: true,
      dragTurn: true,
      photoMotion: true,
      matchingPdf: true,
    },
    pages: matrixPages(brandImages),
    flipSlug: "matrix-slug",
  };
}
