import { emptySlot, type EditorPage } from "./editor-pages";

export type FinishedBook = {
  brochureId: string;
  flipbookFile: string;
  pdfFile: string;
  downloadName: string;
  pages: readonly string[];
};

/** Finished books already made as a flipbook and a PDF. The editor shows these same pages. */
export const FINISHED_BOOKS: readonly FinishedBook[] = [
  {
    brochureId: "e8adc996-93f4-42f9-b63f-000aa2070a73",
    flipbookFile: "content/flipbooks/hastings-land.html",
    pdfFile: "public/brochure-demo/out/1.25-Wooded-Acres.pdf",
    downloadName: "1.25 Wooded Acres.pdf",
    pages: [
      "/assets/listings/hastings-o6449907/page-01.webp",
      "/assets/listings/hastings-o6449907/page-02.webp",
      "/assets/listings/hastings-o6449907/page-03.webp",
      "/assets/listings/hastings-o6449907/page-04.webp",
      "/assets/listings/hastings-o6449907/page-05.webp",
      "/assets/listings/hastings-o6449907/page-06.webp",
      "/assets/listings/hastings-o6449907/page-07.webp",
      "/assets/listings/hastings-o6449907/page-08.webp",
      "/assets/listings/hastings-o6449907/page-09.webp",
    ],
  },
];

export function finishedBook(brochureId: string): FinishedBook | null {
  return FINISHED_BOOKS.find((book) => book.brochureId === brochureId) ?? null;
}

export function finishedBookPages(book: FinishedBook): EditorPage[] {
  return book.pages.map((src, index) => ({
    id: `p${index + 1}`,
    hidden: false,
    layout: "bleed",
    headerLeft: emptySlot(""),
    headerMid: emptySlot(""),
    headerRight: emptySlot(""),
    kicker: emptySlot(""),
    heading: emptySlot(""),
    body: [],
    photos: [
      {
        photoId: `page-${String(index + 1).padStart(2, "0")}`,
        src,
        caption: emptySlot(""),
        showCaption: false,
        cropX: 50,
        cropY: 50,
        cropZoom: 1,
      },
    ],
    stats: [],
  }));
}

export function flipbookHtml(html: string, pdfPath: string) {
  return html.replaceAll('href="brochure.pdf"', `href="${pdfPath}"`);
}
