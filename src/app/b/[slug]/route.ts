import { readFile } from "fs/promises";
import path from "path";
import { FLIP_FILES, readFlipLink, withBase, withPublicPdf } from "@/lib/flip-link";

const MISSING = `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><title>Link not found</title></head><body style="font-family:Inter,sans-serif;background:#F7F6F2;color:#16191C;padding:64px 24px"><h1 style="font-weight:500">This brochure link is not valid.</h1><p><a href="/">Foliostead</a></p></body></html>`;

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  let kind: ReturnType<typeof readFlipLink> = null;
  try {
    kind = readFlipLink(decodeURIComponent(slug));
  } catch {
    kind = null;
  }
  if (!kind) {
    return new Response(MISSING, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
  const spec = FLIP_FILES[kind];
  const html = withPublicPdf(await readFile(path.join(process.cwd(), spec.file), "utf8"), spec.pdfHref);
  return new Response(withBase(html, spec.base), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  });
}
