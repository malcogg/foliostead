import { readFile } from "fs/promises";
import path from "path";
import { isDraftId, readOwnedDraft } from "./brochure-draft";
import { getSql } from "./db";
import { finishedBook, flipbookHtml, type FinishedBook } from "./finished-book";
import { clerkConfigured } from "./payments";
import { auth } from "@clerk/nextjs/server";

export async function ownedFinishedBook(brochureId: string): Promise<FinishedBook | null> {
  if (!clerkConfigured() || !isDraftId(brochureId)) return null;
  const book = finishedBook(brochureId);
  if (!book) return null;
  const { userId } = await auth();
  if (!userId) return null;
  const sql = getSql();
  if (!sql) return null;
  try {
    const draft = await readOwnedDraft(sql, brochureId, userId);
    return draft ? book : null;
  } catch {
    return null;
  }
}

export async function readFinishedFlipbook(book: FinishedBook, pdfPath: string) {
  const html = await readFile(path.join(process.cwd(), book.flipbookFile), "utf8");
  return flipbookHtml(html, pdfPath);
}

export async function readFinishedPdf(book: FinishedBook) {
  return readFile(path.join(process.cwd(), book.pdfFile));
}
