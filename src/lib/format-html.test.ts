import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { sampleEditorPages } from "./editor-pages";
import { formatSheetHtml } from "./format-html";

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
  facts: { ...emptyFacts, beds: "3", baths: "2" },
  photos: [],
  brand: { ...emptyBrand, companyName: "Owner Co", contactName: "Ada" },
  style: {
    layout: "wide",
    format: "trifold",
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

describe("formatSheetHtml", () => {
  it("renders a trifold from draft facts without a second listing copy", () => {
    const html = formatSheetHtml(draft, draft.pages, "trifold", "outside");
    expect(html).toContain('data-format="trifold"');
    expect(html).toContain("10 Owner Lane");
    expect(html).toContain("Owner Co");
    expect(html).toContain('data-cover="true"');
    expect(html).not.toContain("Ask Grok");
  });

  it("renders the native mobile single page", () => {
    const html = formatSheetHtml(draft, draft.pages, "single", "outside", "mobile");
    expect(html).toContain('data-device="mobile"');
    expect(html).toContain("The water is on the balcony.");
  });
});
