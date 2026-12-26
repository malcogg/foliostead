import { describe, expect, it } from "vitest";
import { contrastRatio, readableOn } from "./brochure-contrast";
import { MATRIX_LAYOUTS, matrixPages } from "./brochure-matrix-fixture";

describe("brochure contrast", () => {
  it("keeps small text at 4.5:1 on every design paper", () => {
    for (const paper of ["#FAF8F3", "#FFFFFF", "#F3EDE3", "#F4F7F6", "#FBFAF7", "#F7F4EF", "#F4F4F1", "#F3EFE6"]) {
      expect(contrastRatio("#5E6B66", paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(readableOn("#B08D4C", paper), paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(readableOn("#FF5A1F", paper), paper)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio("#6E655D", "#F7F4EF")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#6B6F6B", "#F4F4F1")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#5B665F", "#F3EFE6")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(readableOn("#B85D3B", "#F7F4EF"), "#F7F4EF")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(readableOn("#B5945B", "#F3EFE6"), "#F3EFE6")).toBeGreaterThanOrEqual(4.5);
  });

  it("darkens a light accent that fails on heritage paper", () => {
    expect(contrastRatio("#E8D7A8", "#F3EDE3")).toBeLessThan(4.5);
    expect(contrastRatio(readableOn("#E8D7A8", "#F3EDE3"), "#F3EDE3")).toBeGreaterThanOrEqual(4.5);
  });

  it("builds a matrix book that contains every page layout", () => {
    expect(matrixPages(true).map((page) => page.layout)).toEqual(MATRIX_LAYOUTS);
    expect(matrixPages(false).find((page) => page.layout === "back")?.photos).toEqual([]);
  });
});
