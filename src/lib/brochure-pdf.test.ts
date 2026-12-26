import { describe, expect, it } from "vitest";
import { brochurePrintHtml, brochurePrintHtmlWithFonts, pdfDownloadName, renderBrochurePdf } from "./brochure-pdf";
import { sampleEditorDraft } from "./editor-pages";

describe("brochure pdf html", () => {
  it("prints the same pages and names the file with the street address", () => {
    const draft = { ...sampleEditorDraft(), streetAddress: "10 Owner Lane", status: "live" as const };
    const client = brochurePrintHtml(draft, "client");
    const print = brochurePrintHtml(draft, "print");
    expect(client).toContain("10 Owner Lane — Foliostead");
    expect(client).toContain("sheet client");
    expect(print).toContain("crop tl");
    expect(print).toContain("8.75in 11.25in");
    expect(pdfDownloadName(draft, "client")).toBe("10 Owner Lane.pdf");
    expect(pdfDownloadName(draft, "print")).toBe("10 Owner Lane print.pdf");
  });

  it("inlines every self-hosted brochure face for Chromium PDF", () => {
    const draft = { ...sampleEditorDraft(), streetAddress: "10 Owner Lane", status: "live" as const };
    const html = brochurePrintHtmlWithFonts(draft, "client");
    expect(html).toContain("data:font/ttf;base64,");
    expect(html).toContain("Playfair Display");
    expect(html).toContain("Cormorant Garamond");
    expect(html).toContain("IBM Plex Mono");
    expect(html).not.toContain("/brochure-demo/assets/fonts/PlayfairDisplay.ttf");
  });

  it("renders a client PDF after the pack faces load", async () => {
    const draft = {
      ...sampleEditorDraft(),
      streetAddress: "10 Owner Lane",
      status: "live" as const,
      style: { ...sampleEditorDraft().style, design: "forma" as const, pack: "forma" as const },
    };
    const pdf = await renderBrochurePdf(draft, "client");
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.byteLength).toBeGreaterThan(1000);
  }, 60_000);
});
