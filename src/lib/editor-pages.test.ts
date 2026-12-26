import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import {
  addPageAtomic,
  applyLayoutAtomic,
  canMakeSpread,
  cleanSlotText,
  deletePageAtomic,
  editorFlipbookPair,
  layoutChoices,
  pagesFromDraft,
  pagesFromStored,
  readPages,
  sampleEditorPages,
} from "./editor-pages";

describe("editor pages", () => {
  it("strips markup from slot text", () => {
    expect(cleanSlotText("<img src=x onerror=alert(1)>Balcony", 80)).toBe("Balcony");
    expect(cleanSlotText("<script>alert(1)</script>Hi", 80)).toBe("Hi");
  });

  it("accepts the sample book and rejects an oversized book", () => {
    const pages = sampleEditorPages();
    expect(readPages(pages)?.length).toBe(15);
    const longBook = Array.from({ length: 45 }, (_, index) => ({ ...pages[0], id: `long-${index + 1}` }));
    expect(readPages(longBook)?.length).toBe(45);
    const oversized = Array.from({ length: 201 }, (_, index) => ({ ...pages[0], id: `p${index + 1}` }));
    expect(readPages(oversized)).toBeNull();
  });

  it("drops a stored document that is not a valid page list", () => {
    expect(pagesFromStored([{ id: "bad" }])).toEqual([]);
  });

  it("keeps split, bleed, and text readable and accepts the new layouts", () => {
    const base = sampleEditorPages()[0];
    for (const layout of ["split", "bleed", "text", "cover", "hero", "editorial", "gallery", "stats", "plan", "back", "vellum"] as const) {
      const photos =
        layout === "gallery"
          ? [...base.photos, ...base.photos, ...base.photos, ...base.photos].slice(0, 4)
          : layout === "vellum"
            ? base.photos.slice(0, 1)
            : base.photos.slice(0, 2);
      expect(readPages([{ ...base, id: `lay-${layout}`, layout, photos }])?.[0]?.layout).toBe(layout);
    }
  });

  it("allows four photos on a gallery page and rejects a third photo on split", () => {
    const base = sampleEditorPages()[3]!;
    const four = [base.photos[0]!, base.photos[1]!, base.photos[0]!, base.photos[1]!];
    expect(readPages([{ ...base, layout: "gallery", photos: four }])?.[0]?.photos).toHaveLength(4);
    expect(readPages([{ ...base, layout: "split", photos: four.slice(0, 3) }])).toBeNull();
  });

  it("adds a floor plan page only when a plan file was uploaded", () => {
    const draft: BrochureDraft = {
      id: "local",
      streetAddress: "10 Owner Lane",
      city: "Lake Park, FL",
      price: "$100,000",
      kind: "draft-local",
      status: "draft",
      sourceKind: "manual",
      sourceUrl: "",
      rightsConfirmed: true,
      facts: { ...emptyFacts },
      photos: [
        {
          id: "living",
          name: "Living room",
          chapter: "Arrival / Cover",
          cover: true,
          src: "/assets/listings/lake-shore-1008/living.webp",
        },
      ],
      brand: { ...emptyBrand },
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
      pages: [],
    };
    expect(pagesFromDraft(draft).some((page) => page.layout === "plan")).toBe(false);
    const withPlan = pagesFromDraft({
      ...draft,
      photos: [
        ...draft.photos,
        {
          id: "plan",
          name: "Floor plan",
          chapter: "Floor plan",
          cover: false,
          src: "/assets/listings/lake-shore-1008/kitchen.webp",
        },
      ],
    });
    const plan = withPlan.find((page) => page.layout === "plan");
    expect(plan?.photos[0]?.src).toBe("/assets/listings/lake-shore-1008/kitchen.webp");
    expect(withPlan.filter((page) => page.layout === "bleed")).toHaveLength(0);
    expect(withPlan[0]?.photos[0]?.src).toBe("/assets/listings/lake-shore-1008/living.webp");
    expect(withPlan.some((page) => page.layout === "back")).toBe(true);
    expect(withPlan.find((page) => page.layout === "back")?.photos[0]?.src).toBe(
      "/assets/listings/lake-shore-1008/living.webp",
    );
    const branded = pagesFromDraft({
      ...draft,
      brand: {
        ...draft.brand,
        companyName: "Active Life Properties",
        contactName: "Matthew Pfohl",
        logoSrc: "/assets/listings/lake-shore-1008/kitchen.webp",
        headshotSrc: "/assets/listings/lake-shore-1008/living.webp",
      },
    });
    expect(branded.find((page) => page.layout === "back")?.photos.map((photo) => photo.src)).toEqual([
      "/assets/listings/lake-shore-1008/living.webp",
      "/assets/listings/lake-shore-1008/living.webp",
      "/assets/listings/lake-shore-1008/kitchen.webp",
    ]);
    const rejected = pagesFromDraft({
      ...draft,
      brand: {
        ...draft.brand,
        logoSrc: "/assets/brand/active-life.webp",
        headshotSrc: "/assets/agents/matthew.webp",
      },
    });
    expect(rejected.find((page) => page.layout === "back")?.photos.map((photo) => photo.photoId)).toEqual(["living"]);
  });

  it("never uses a filename heading, a zero stat, a ZIP city, or Brochure", () => {
    const draft: BrochureDraft = {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      streetAddress: "10 Owner Lane",
      city: "23889",
      price: "$100,000",
      kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      status: "draft",
      sourceKind: "manual",
      sourceUrl: "",
      rightsConfirmed: true,
      facts: { ...emptyFacts, beds: "0", baths: "2", description: "A quiet street." },
      photos: [
        {
          id: "cover",
          name: "HarvestMoon Fun Farm.jpg",
          chapter: "Arrival / Cover",
          cover: true,
          src: "/assets/listings/lake-shore-1008/living.webp",
        },
        {
          id: "kitchen",
          name: "Kitchen.png",
          chapter: "Gallery",
          cover: false,
          src: "/assets/listings/lake-shore-1008/kitchen.webp",
        },
      ],
      brand: { ...emptyBrand, companyName: "Active Life Properties" },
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
      pages: [],
    };
    const pages = pagesFromDraft(draft);
    expect(pages[0]?.headerLeft.text).toBe("Active Life Properties");
    expect(pages[0]?.headerMid.text).toBe("");
    expect(pages.some((page) => page.heading.text.includes(".jpg") || page.heading.text.includes(".png"))).toBe(false);
    expect(pages.flatMap((page) => page.photos.map((photo) => photo.src))).toEqual([
      "/assets/listings/lake-shore-1008/living.webp",
      "/assets/listings/lake-shore-1008/kitchen.webp",
      "/assets/listings/lake-shore-1008/kitchen.webp",
      "/assets/listings/lake-shore-1008/living.webp",
    ]);
    expect(pages.find((page) => page.layout === "residence" || page.layout === "text")?.stats.map((stat) => stat.value.text)).toEqual([
      "2",
    ]);
    expect(pages.some((page) => page.headerLeft.text === "Brochure")).toBe(false);
    expect(pages.some((page) => page.photos.some((photo) => photo.caption.text === "Gallery"))).toBe(false);
  });

  it("keeps spread pairs atomic when changing layout or deleting a page", () => {
    const pages = sampleEditorPages();
    expect(pages[1]?.layout).toBe("spread");
    expect(pages[2]?.layout).toBe("spread");
    const opened = applyLayoutAtomic(pages, 1, "essay", pages[1]!.photos);
    expect(opened[1]?.layout).toBe("essay");
    expect(opened[2]?.layout).toBe("essay");
    expect(opened.some((page) => page.layout === "spread" && page.spreadId === "s1")).toBe(false);
    const paired = applyLayoutAtomic(opened, 1, "spread", opened[1]!.photos);
    expect(paired[1]?.layout).toBe("spread");
    expect(paired[2]?.layout).toBe("spread");
    expect(paired[1]?.spreadId).toBe(paired[2]?.spreadId);
    const trimmed = deletePageAtomic(paired, 1);
    expect(trimmed).toHaveLength(pages.length - 2);
    expect(trimmed[1]?.layout).not.toBe("spread");
  });

  it("adds a normal interior page after a spread instead of a third spread half", () => {
    const pages = sampleEditorPages();
    const added = addPageAtomic(pages, 1, {
      ...pages[1]!,
      id: "added-spread",
      heading: { ...pages[1]!.heading, text: "New page" },
    });
    expect(added).toHaveLength(pages.length + 1);
    expect(added[1]?.layout).toBe("spread");
    expect(added[2]?.layout).toBe("spread");
    expect(added[1]?.spreadId).toBe(added[2]?.spreadId);
    expect(added[3]?.layout).toBe("essay");
    expect(added[3]?.spreadId).toBeUndefined();
    expect(added[3]?.spreadSide).toBeUndefined();
    expect(added.filter((page) => page.layout === "spread" && page.spreadId === "s1")).toHaveLength(2);
  });

  it("refuses to turn the page next to the back cover into a spread", () => {
    const pages = sampleEditorPages();
    const edge = pages.length - 2;
    expect(pages[edge + 1]?.layout).toBe("back");
    expect(canMakeSpread(pages, edge)).toBe(false);
    expect(layoutChoices(pages[edge]!, pages, edge).some((item) => item.id === "spread")).toBe(false);
    const next = applyLayoutAtomic(pages, edge, "spread", pages[edge]!.photos);
    expect(next).toBe(pages);
    expect(next[edge]?.layout).not.toBe("spread");
    expect(next[edge + 1]?.layout).toBe("back");
  });

  it("downgrades an orphaned half-spread to hero when reading pages", () => {
    const pages = sampleEditorPages();
    const orphaned = pages.map((page, index) =>
      index === 2 ? { ...page, layout: "essay" as const, spreadSide: undefined, spreadId: undefined } : page,
    );
    const read = readPages(orphaned);
    expect(read?.[1]?.layout).toBe("hero");
    expect(read?.[1]?.spreadId).toBeUndefined();
    expect(read?.[1]?.spreadSide).toBeUndefined();
    expect(read?.[2]?.layout).toBe("essay");
    expect(read?.some((page) => page.layout === "spread" && page.spreadId === "s1")).toBe(false);
  });

  it("keeps the selected page in the flipbook pair after adding a page after the cover", () => {
    const pages = sampleEditorPages();
    const added = addPageAtomic(pages, 0, {
      ...pages[3]!,
      id: "after-cover",
      layout: "essay",
      heading: { ...pages[3]!.heading, text: "New page" },
    });
    expect(added[1]?.id).toBe("after-cover");
    for (let index = 0; index < added.length; index += 1) {
      const pair = editorFlipbookPair(added, index);
      expect([pair.left, pair.right].filter((value) => value != null)).toContain(index);
    }
    expect(editorFlipbookPair(added, 1)).toEqual({ left: 1, right: null });
  });
});
