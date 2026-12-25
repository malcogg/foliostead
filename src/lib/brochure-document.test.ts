import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { brochureDocument } from "./brochure-document";
import { sampleEditorPages } from "./editor-pages";

const draft: BrochureDraft = {
  id: "local",
  streetAddress: "10 Owner Lane",
  city: "Lake Park, FL",
  price: "$100,000",
  kind: "local",
  status: "draft",
  sourceKind: "manual",
  sourceUrl: "",
  rightsConfirmed: true,
  facts: { ...emptyFacts, beds: "3", baths: "2", sqft: "1800", built: "2024", features: ["Pool"] },
  photos: [],
  brand: { ...emptyBrand, companyName: "Owner Co", contactName: "Ada" },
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
};

describe("brochureDocument", () => {
  it("projects listing facts without inventing nearby places", () => {
    const doc = brochureDocument(draft);
    expect(doc.title).toBe("10 Owner Lane");
    expect(doc.company).toBe("Owner Co");
    expect(doc.specs.map((item) => item.value)).toEqual(["3", "2", "1800", "2024"]);
    expect(doc.highlights).toEqual(["Pool"]);
    expect(doc.nearbyTitle).toBe("");
  });

  it("omits empty photo slots", () => {
    const sparse = brochureDocument({ ...draft, pages: [], photos: [] }, []);
    expect(sparse.photos.gallery).toEqual([]);
    expect(sparse.photos.cover).toBeUndefined();
  });
});
