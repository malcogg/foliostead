import { describe, expect, it } from "vitest";
import { FLIP_FILES, FLIP_KINDS, isFlipKind, withPublicPdf } from "./flip-link";

describe("flip link kinds", () => {
  it("appends Hastings after the existing kinds", () => {
    expect(FLIP_KINDS.at(-1)).toBe("hastings");
    expect(FLIP_KINDS.slice(0, 6)).toEqual(["7r", "7r3d", "16ft", "hp", "a1a3d", "ls3d"]);
    expect(isFlipKind("hastings")).toBe(true);
    expect(FLIP_FILES.hastings.file).toBe("content/flipbooks/hastings-land.html");
  });

  it("points a public Hastings book at the print PDF", () => {
    expect(withPublicPdf('<a href="brochure.pdf" download>Download PDF</a>', FLIP_FILES.hastings.pdfHref)).toContain(
      'href="/brochure-demo/out/1.25-Wooded-Acres.pdf"',
    );
  });
});
