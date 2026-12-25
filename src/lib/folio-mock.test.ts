import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { mockAgentCopy, mockCompanyCopy, mockFolioBrochurePatch } from "./folio-mock";

const draft: BrochureDraft = {
  id: "local",
  streetAddress: "10 Main St",
  city: "Town",
  price: "$1",
  kind: "draft-local",
  status: "draft",
  sourceKind: "manual",
  sourceUrl: "",
  rightsConfirmed: true,
  facts: { ...emptyFacts },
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
  pages: [],
};

describe("folio mock", () => {
  it("returns a local patch without inventing a live model call", () => {
    const result = mockFolioBrochurePatch("tighten the headline", draft, []);
    expect(result.summary).toContain("Folio preview");
    expect(result.patch.facts?.description).toContain("10 Main St");
  });

  it("writes company and agent preview copy from known names", () => {
    expect(mockCompanyCopy({ companyName: "Owner Co", brochureCount: 1 }).tagline).toContain("Owner Co");
    expect(mockAgentCopy({ name: "Ada", companyName: "Owner Co" }).headline).toContain("Ada");
  });
});
