import { ownedFinishedBook, readFinishedPdf } from "@/lib/finished-book-server";
import { isDraftId, readOwnedDraft } from "@/lib/brochure-draft";
import { pdfDownloadName, renderBrochurePdf, type PdfKind } from "@/lib/brochure-pdf";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { auth } from "@clerk/nextjs/server";

type RouteContext = { params: Promise<{ id: string }> };

function pdfKind(request: Request): PdfKind {
  const kind = new URL(request.url).searchParams.get("kind");
  return kind === "print" ? "print" : "client";
}

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const finished = await ownedFinishedBook(id);
  if (finished) {
    const pdf = await readFinishedPdf(finished);
    return new Response(pdf, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${finished.downloadName}"`,
        "cache-control": "private, no-store",
      },
    });
  }
  if (!clerkConfigured() || !isDraftId(id)) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  }
  const { userId } = await auth();
  if (!userId) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  const sql = getSql();
  if (!sql) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  try {
    const draft = await readOwnedDraft(sql, id, userId);
    if (!draft || draft.status !== "live") {
      return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
    }
    const kind = pdfKind(request);
    const pdf = await renderBrochurePdf(draft, kind);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${pdfDownloadName(draft, kind)}"`,
        "cache-control": "private, no-store",
      },
    });
  } catch {
    return new Response("PDF is not connected yet.", { status: 503, headers: { "cache-control": "no-store" } });
  }
}
