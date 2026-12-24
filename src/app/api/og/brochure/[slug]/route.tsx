import { ImageResponse } from "next/og";
import { brochureOgCard } from "@/lib/brochure-og";
import { BrochureOgCardView } from "@/lib/brochure-og-card";
import { ogBrandMarkDataUri, ogFontData, ogPageDataUri } from "@/lib/brochure-og-image";
import { readFlipLink } from "@/lib/flip-link";

const CACHE = "public, max-age=86400, s-maxage=86400";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug: raw } = await context.params;
  let kind: ReturnType<typeof readFlipLink> = null;
  try {
    kind = readFlipLink(decodeURIComponent(raw));
  } catch {
    kind = null;
  }
  if (!kind) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  }

  try {
    const card = brochureOgCard(kind);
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
        "cache-control": CACHE,
        "content-type": "image/png",
      },
    });
  } catch {
    return new Response("OG image unavailable", { status: 500, headers: { "cache-control": "no-store" } });
  }
}
