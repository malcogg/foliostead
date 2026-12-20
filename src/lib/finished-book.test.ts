import { describe, expect, it } from "vitest";
import { readPages } from "./editor-pages";
import { finishedBook, finishedBookPages, flipbookHtml } from "./finished-book";

describe("finished book", () => {
  it("keeps the Hastings book as nine full pages", () => {
    const book = finishedBook("e8adc996-93f4-42f9-b63f-000aa2070a73");
    expect(book?.pages).toHaveLength(9);
    expect(book?.pages[0]).toBe("/assets/listings/hastings-o6449907/page-01.webp");
    expect(readPages(finishedBookPages(book!))?.length).toBe(9);
  });

  it("points the flipbook PDF link at the account download", () => {
    expect(flipbookHtml('<a href="brochure.pdf" download>Download PDF</a>', "/app/brochures/x/pdf")).toContain(
      'href="/app/brochures/x/pdf"',
    );
  });
});
