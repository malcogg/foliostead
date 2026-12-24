import { readFile } from "fs/promises";
import path from "path";
import { brochureOgCard, brochureOgCardFromDraft, withShareMeta } from "@/lib/brochure-og";
import { getSql } from "@/lib/db";
import { FLIP_FILES, readFlipLink, withBase, withPublicPdf } from "@/lib/flip-link";
import { readLiveBook } from "@/lib/live-book";
import { liveBookHtml } from "@/lib/live-book-html";

const MISSING = `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><title>Link not found</title></head><body style="font-family:Inter,sans-serif;background:#F7F6F2;color:#16191C;padding:64px 24px"><h1 style="font-weight:500">This brochure link is not valid.</h1><p><a href="/">Foliostead</a></p></body></html>`;

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  let decoded = "";
  let kind: ReturnType<typeof readFlipLink> = null;
  try {
    decoded = decodeURIComponent(slug);
    kind = readFlipLink(decoded);
  } catch {
    kind = null;
  }
  if (kind) {
    const spec = FLIP_FILES[kind];
    const html = withPublicPdf(await readFile(path.join(process.cwd(), spec.file), "utf8"), spec.pdfHref);
    return new Response(withShareMeta(withBase(html, spec.base), decoded, brochureOgCard(kind)), {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "private, no-store",
      },
    });
  }
  const live = await readLiveBook(getSql(), decoded);
  if (!live) {
    return new Response(MISSING, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return new Response(withShareMeta(liveBookHtml(live), decoded, brochureOgCardFromDraft(live.draft)), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  });
}
