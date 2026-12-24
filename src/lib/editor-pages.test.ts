import { describe, expect, it } from "vitest";
import { cleanSlotText, pagesFromStored, readPages, sampleEditorPages } from "./editor-pages";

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
});
