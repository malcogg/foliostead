import { ownedFinishedBook, readFinishedPdf } from "@/lib/finished-book-server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const book = await ownedFinishedBook(id);
  if (!book) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  }
  const pdf = await readFinishedPdf(book);
  return new Response(pdf, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${book.downloadName}"`,
      "cache-control": "private, no-store",
    },
  });
}
