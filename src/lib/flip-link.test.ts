import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  FLIP_FILES,
  FLIP_KINDS,
  SAMPLE_FLIP_KINDS,
  isCustomerFlipKind,
  isFlipKind,
  isSampleFlipKind,
  mintDraftFlipLink,
  mintFlipLink,
  readDraftFlipLink,
  readFlipLink,
  withPublicPdf,
} from "./flip-link";

describe("flip link kinds", () => {
  it("appends Hastings after the existing kinds", () => {
    expect(FLIP_KINDS.at(-1)).toBe("hastings");
    expect(FLIP_KINDS.slice(0, 6)).toEqual(["7r", "7r3d", "16ft", "hp", "a1a3d", "ls3d"]);
    expect(isFlipKind("hastings")).toBe(true);
    expect(FLIP_FILES.hastings.file).toBe("content/flipbooks/hastings-land.html");
  });

  it("keeps Hastings readable and off the public sample mint list", () => {
    expect(isSampleFlipKind("hastings")).toBe(false);
    expect(isCustomerFlipKind("hastings")).toBe(true);
    expect(SAMPLE_FLIP_KINDS).toEqual(["7r", "7r3d", "16ft", "hp", "a1a3d", "ls3d"]);
    expect(isSampleFlipKind("a1a3d")).toBe(true);
  });

  it("points a public Hastings book at the print PDF", () => {
    expect(withPublicPdf('<a href="brochure.pdf" download>Download PDF</a>', FLIP_FILES.hastings.pdfHref)).toContain(
      'href="/brochure-demo/out/1.25-Wooded-Acres.pdf"',
    );
  });
});

describe("draft flip slugs", () => {
  const previous = process.env.FOLIOSTEAD_LINK_SECRET;

  beforeEach(() => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
  });

  afterEach(() => {
    if (previous == null) delete process.env.FOLIOSTEAD_LINK_SECRET;
    else process.env.FOLIOSTEAD_LINK_SECRET = previous;
  });

  it("keeps version-1 sample slugs readable and rejects them as draft slugs", () => {
    const slug = mintFlipLink("a1a3d");
    expect(readFlipLink(slug)).toBe("a1a3d");
    expect(readDraftFlipLink(slug)).toBe(false);
  });

  it("mints a version-2 slug that is not a static kind", () => {
    const slug = mintDraftFlipLink();
    expect(readDraftFlipLink(slug)).toBe(true);
    expect(readFlipLink(slug)).toBeNull();
    expect(readDraftFlipLink("not-a-slug")).toBe(false);
  });
});
