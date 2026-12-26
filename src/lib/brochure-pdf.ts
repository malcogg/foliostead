import { createElement } from "react";
import { readFileSync } from "fs";
import path from "path";
import { FlagshipPage } from "@/components/brochure/flagship-page";
import type { BrochureDraft } from "./brochure-draft";
import { FLAGSHIP_PAGE_CSS } from "./flagship-css";
import { PAGE_CSS } from "./brochure-page-css";
import { renderFlagshipHtml } from "./render-flagship-html";
import { visibleLivePages } from "./live-book";
import { escapeHtml } from "./live-book-html";

export type PdfKind = "client" | "print";

const CLIENT = { width: 816, height: 1056, bleed: 0 };
const PRINT = { width: 840, height: 1080, bleed: 12 };

function pageHtml(draft: BrochureDraft, index: number, pages: ReturnType<typeof visibleLivePages>) {
  const page = pages[index];
  if (!page) return "";
  return renderFlagshipHtml(
    createElement(FlagshipPage, {
      page,
      pageNumber: index + 1,
      pageCount: pages.length,
      draft,
      sample: false,
      print: true,
    }),
  );
}

function cropMarks() {
  return `<i class="crop tl"></i><i class="crop tr"></i><i class="crop bl"></i><i class="crop br"></i>`;
}

/** Print HTML of the same magazine pages. Client is Letter; print adds 0.125″ bleed and crop marks. */
export function brochurePrintHtml(draft: BrochureDraft, kind: PdfKind) {
  const pages = visibleLivePages(draft);
  const box = kind === "print" ? PRINT : CLIENT;
  const sheets = pages
    .map((_, index) => {
      const inner = pageHtml(draft, index, pages);
      if (kind === "client") {
        return `<section class="sheet client">${inner}</section>`;
      }
      return `<section class="sheet print">${cropMarks()}<div class="trim">${inner}</div></section>`;
    })
    .join("");
  const title = draft.streetAddress.trim()
    ? `${escapeHtml(draft.streetAddress.trim())} — Foliostead`
    : "Foliostead";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>
${PAGE_CSS}${FLAGSHIP_PAGE_CSS}
html,body{margin:0;background:#fff}
.sheet{position:relative;width:${box.width}px;height:${box.height}px;overflow:hidden;page-break-after:always;background:#fff}
.sheet.client .pg,.sheet.client .bp{width:816px;height:1056px}
.sheet.print{padding:${box.bleed}px;box-sizing:border-box}
.sheet.print .trim{width:816px;height:1056px;overflow:hidden}
.crop{position:absolute;width:10px;height:10px;border-color:#111;border-style:solid}
.crop.tl{left:2px;top:2px;border-width:1px 0 0 1px}
.crop.tr{right:2px;top:2px;border-width:1px 1px 0 0}
.crop.bl{left:2px;bottom:2px;border-width:0 0 1px 1px}
.crop.br{right:2px;bottom:2px;border-width:0 1px 1px 0}
@page{size:${kind === "print" ? "8.75in 11.25in" : "letter"};margin:0}
</style></head><body>${sheets}</body></html>`;
}

export function pdfDownloadName(draft: BrochureDraft, kind: PdfKind) {
  const base = draft.streetAddress.trim() || "brochure";
  const safe = base.replace(/[^\w.\- ]+/g, "").trim() || "brochure";
  return kind === "print" ? `${safe} print.pdf` : `${safe}.pdf`;
}

async function launchChromium() {
  const playwright = await import("@playwright/test");
  return playwright.chromium.launch({ args: ["--no-sandbox"] });
}

const PDF_FONT_FILES = [
  "Fraunces.ttf",
  "DMSans.ttf",
  "PlayfairDisplay.ttf",
  "Syne.ttf",
  "CormorantGaramond.ttf",
  "IBMPlexMono.ttf",
  "IBMPlexMono-Medium.ttf",
  "Inter.ttf",
] as const;

/** Inline self-hosted faces so Chromium setContent can paint them without a document URL. */
export function brochurePrintHtmlWithFonts(draft: BrochureDraft, kind: PdfKind) {
  let html = brochurePrintHtml(draft, kind);
  const dir = path.join(process.cwd(), "public/brochure-demo/assets/fonts");
  for (const file of PDF_FONT_FILES) {
    const abs = path.join(dir, file);
    const data = readFileSync(abs).toString("base64");
    html = html.replaceAll(`/brochure-demo/assets/fonts/${file}`, `data:font/ttf;base64,${data}`);
  }
  return html;
}

export const PDF_FONT_FAMILIES = [
  "Fraunces",
  "DM Sans",
  "Playfair Display",
  "Syne",
  "Cormorant Garamond",
  "IBM Plex Mono",
  "Inter",
] as const;

/** Screenshot-free Chromium PDF of the same pages. */
export async function renderBrochurePdf(draft: BrochureDraft, kind: PdfKind): Promise<Buffer> {
  const html = brochurePrintHtmlWithFonts(draft, kind);
  const browser = await launchChromium();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(async (families) => {
      await document.fonts.ready;
      for (const family of families) {
        const face = family.includes(" ") ? `"${family}"` : family;
        await document.fonts.load(`16px ${face}`);
        const loaded = document.fonts.check(`16px ${face}`);
        if (!loaded) throw new Error(`PDF font failed to load: ${family}`);
      }
    }, [...PDF_FONT_FAMILIES]);
    const pdf = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
      width: kind === "print" ? "8.75in" : "8.5in",
      height: kind === "print" ? "11.25in" : "11in",
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
