import { describe, expect, it } from "vitest";
import { designTokens, readBookDesign } from "./brochure-designs";
import { readStyle } from "./brochure-draft";
import { resolveStylePack, STYLE_PACKS, stylePack } from "./style-packs";

describe("style packs", () => {
  it("locks the five picker names and mockup tokens", () => {
    expect(STYLE_PACKS.map((item) => item.label)).toEqual(["Classic", "Flagship", "Forma", "Gallery", "Heritage"]);
    expect(stylePack("flagship").paper).toBe("#FBFAF7");
    expect(stylePack("flagship").padX).toBe("64px");
    expect(stylePack("forma").paper).toBe("#F7F4EF");
    expect(stylePack("forma").accent).toBe("#B85D3B");
    expect(stylePack("forma").heading).toContain("Playfair Display");
    expect(stylePack("gallery").paper).toBe("#F4F4F1");
    expect(stylePack("gallery").headingWeight).toBe(300);
    expect(stylePack("heritage").paper).toBe("#F3EFE6");
    expect(stylePack("heritage").heading).toContain("Cormorant Garamond");
    expect(stylePack("classic").paper).toBe("#FBFAF7");
    expect(stylePack("classic").padX).toBe("56px");
  });

  it("reads stored editorial as Classic and keeps Estate heritage without a pack", () => {
    expect(readBookDesign("editorial")).toBe("classic");
    expect(readStyle({}).design).toBe("classic");
    expect(readStyle({}).pack).toBe("classic");
    expect(resolveStylePack({ design: "editorial" })).toBe("classic");
    expect(resolveStylePack({ design: "heritage" })).toBeNull();
    expect(designTokens("heritage").paper).toBe("#F3EDE3");
    expect(designTokens("heritage", "heritage").paper).toBe("#F3EFE6");
    expect(readStyle({ design: "heritage" }).pack).toBeUndefined();
    expect(readStyle({ design: "minimal" }).design).toBe("minimal");
    expect(readStyle({ design: "coastal" }).design).toBe("coastal");
  });

  it("does not invent pack names", () => {
    const blob = JSON.stringify(STYLE_PACKS);
    expect(blob).not.toMatch(/Behance|Architectural Digest|Palm Beach/i);
  });
});
