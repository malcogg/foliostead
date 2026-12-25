import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { pagesFromDraft } from "./editor-pages";
import { preflightBrochure } from "./brochure-preflight";

function readyDraft(patch: Partial<BrochureDraft> = {}): BrochureDraft {
  const draft: BrochureDraft = {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    streetAddress: "10 Owner Lane",
    city: "Lake Park, FL",
    price: "$100,000",
    kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    status: "draft",
    sourceKind: "manual",
    sourceUrl: "",
    rightsConfirmed: true,
    facts: { ...emptyFacts, beds: "3", sqft: "1200", description: "A quiet street at 10 Owner Lane." },
    photos: [
      {
        id: "cover",
        name: "Arrival / Cover",
        chapter: "Arrival / Cover",
        cover: true,
        src: "/assets/listings/lake-shore-1008/living.webp",
      },
    ],
    brand: { ...emptyBrand, contactName: "Ada", companyName: "Owner Co" },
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
    ...patch,
  };
  return { ...draft, pages: patch.pages ?? pagesFromDraft(draft) };
}

describe("brochure preflight", () => {
  it("accepts a complete listing", () => {
    expect(preflightBrochure(readyDraft()).ok).toBe(true);
  });

  it("blocks a placeholder address, missing identity, missing cover, ZIP city, filename headings, and absurd $/sq ft", () => {
    expect(preflightBrochure(readyDraft({ streetAddress: "Untitled draft" })).ok).toBe(false);
    expect(preflightBrochure(readyDraft({ streetAddress: "Test #1" })).ok).toBe(false);
    expect(preflightBrochure(readyDraft({ brand: { ...emptyBrand } })).ok).toBe(false);
    expect(preflightBrochure(readyDraft({ photos: [] })).ok).toBe(false);
    expect(preflightBrochure(readyDraft({ city: "23889" })).ok).toBe(false);
    expect(
      preflightBrochure(
        readyDraft({
          facts: { ...emptyFacts, description: "See 615 Eden Dr for the house.", pricePerSqft: "$40000" },
        }),
      ).ok,
    ).toBe(false);
    const dirty = readyDraft();
    dirty.pages[0]!.heading.text = "HarvestMoon Fun Farm.jpg";
    expect(preflightBrochure(dirty, dirty.pages).ok).toBe(false);
  });
});
