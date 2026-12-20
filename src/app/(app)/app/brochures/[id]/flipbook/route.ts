import { ownedFinishedBook, readFinishedFlipbook } from "@/lib/finished-book-server";

type RouteContext = { params: Promise<{ id: string }> };

const MISSING = "Not found";

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const book = await ownedFinishedBook(id);
  if (!book) {
    return new Response(MISSING, { status: 404, headers: { "cache-control": "no-store" } });
  }
  const html = await readFinishedFlipbook(book, `/app/brochures/${id}/pdf`);
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  });
}
