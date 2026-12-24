import { ImageResponse } from "next/og";
import { brochureOgCard, brochureOgCardFromDraft, type BrochureOgCard } from "@/lib/brochure-og";
import { BrochureOgCardView } from "@/lib/brochure-og-card";
import { ogBrandMarkDataUri, ogFontData, ogPageDataUri } from "@/lib/brochure-og-image";
import { getSql } from "@/lib/db";
import { readFlipLink } from "@/lib/flip-link";
import { readLiveBook } from "@/lib/live-book";

const CACHE = "public, max-age=86400, s-maxage=86400";
const LIVE_CACHE = "public, max-age=60, s-maxage=300";

type RouteContext = { params: Promise<{ slug: string }> };

async function ogCardForSlug(slug: string): Promise<{ card: BrochureOgCard; cache: string } | null> {
  let kind: ReturnType<typeof readFlipLink> = null;
  try {
    kind = readFlipLink(slug);
  } catch {
    kind = null;
  }
  if (kind) return { card: brochureOgCard(kind), cache: CACHE };
  const live = await readLiveBook(getSql(), slug);
  if (!live) return null;
  return { card: brochureOgCardFromDraft(live.draft), cache: LIVE_CACHE };
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug: raw } = await context.params;
  let decoded = "";
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = "";
  }
  const found = decoded ? await ogCardForSlug(decoded) : null;
  if (!found) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  }

  try {
    const card = found.card;
    const [cover, peek, mark, fraunces, dmSans, dmSansBold] = await Promise.all([
      ogPageDataUri(card.cover),
      card.peek ? ogPageDataUri(card.peek) : Promise.resolve(""),
      ogBrandMarkDataUri(),
      ogFontData("Fraunces-Bold.ttf"),
      ogFontData("DMSans-Regular.ttf"),
      ogFontData("DMSans-Bold.ttf"),
    ]);

    return new ImageResponse(<BrochureOgCardView card={card} cover={cover} peek={peek} mark={mark} />, {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 700, style: "normal" },
        { name: "DM Sans", data: dmSans, weight: 400, style: "normal" },
        { name: "DM Sans", data: dmSansBold, weight: 700, style: "normal" },
      ],
      headers: {
        "cache-control": found.cache,
        "content-type": "image/png",
      },
    });
  } catch {
    return new Response("OG image unavailable", { status: 500, headers: { "cache-control": "no-store" } });
  }
}
