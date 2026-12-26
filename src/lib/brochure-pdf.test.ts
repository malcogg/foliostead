import { describe, expect, it } from "vitest";
import { brochurePrintHtml, pdfDownloadName } from "./brochure-pdf";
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
});
