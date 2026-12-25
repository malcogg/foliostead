import { describe, expect, it } from "vitest";
import { creasePercents, fitScale, FORMAT_LAYOUTS } from "./format-layouts";

describe("format layouts", () => {
  it("keeps the eight canonical canvases and panel ratios", () => {
    expect(FORMAT_LAYOUTS.flipbook).toMatchObject({ w: 1632, h: 1056 });
    expect(FORMAT_LAYOUTS.single).toMatchObject({ w: 816, h: 1056 });
    expect(FORMAT_LAYOUTS.trifold.ratios).toEqual([33.52, 33.52, 32.95]);
    expect(FORMAT_LAYOUTS.gatefold.ratios).toEqual([25, 50, 25]);
    expect(FORMAT_LAYOUTS["double-gatefold"].ratios).toEqual([24, 26, 26, 24]);
    expect(FORMAT_LAYOUTS.accordion.valleys).toEqual([1]);
    expect(FORMAT_LAYOUTS.french.grid).toBe(true);
  });

  it("places accordion valley crease on the second seam", () => {
    expect(creasePercents(FORMAT_LAYOUTS.accordion)).toEqual([25, 50, 75]);
    expect(fitScale(660, 510, 1320, 1020)).toBe(0.5);
  });
});
