import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { brochureOgCard, shareImageUrl, sharePageUrl, withShareMeta } from "./brochure-og";
import { allowedOgPageSrc, ogBrandMarkDataUri, ogPageDataUri } from "./brochure-og-image";
import { allowedPhotoSrc } from "./editor-pages";

describe("brochure OG cards", () => {
  it("uses Hastings facts already printed on the book", () => {
    const card = brochureOgCard("hastings");
    expect(card.title).toBe("Hastings FL 32145");
    expect(card.detail).toContain("$8,000");
    expect(card.byline).toContain("Tiffany Baughn");
    expect(card.pages).toBe(9);
    expect(card.cover).toBe("/assets/listings/hastings-o6449907/page-01.webp");
    expect(card.peek).toBe("/assets/listings/hastings-o6449907/page-02.webp");
    expect(card.eyebrow).toBe("INTERACTIVE BROCHURE · 9 PAGES");
  });

  it("keeps Harbor & Pine and Simplify Further as different books", () => {
    expect(brochureOgCard("hp").byline).toBe("Harbor & Pine");
    expect(brochureOgCard("16ft").byline).toBe("Simplify Further");
  });
});

describe("withShareMeta", () => {
  it("injects absolute share tags and escapes the slug", () => {
    const slug = "abc~def";
    const html = withShareMeta("<html><head><title>Book</title></head></html>", slug, brochureOgCard("a1a3d"));
    expect(html).toContain(`og:url" content="${sharePageUrl(slug)}"`);
    expect(html).toContain(`og:image" content="${shareImageUrl(slug)}"`);
    expect(html).toContain('og:image:type" content="image/png"');
    expect(html).toContain('og:image:width" content="1200"');
    expect(html).toContain('og:image:height" content="630"');
    expect(html).toContain('og:type" content="website"');
    expect(html).toContain('twitter:card" content="summary_large_image"');
    expect(html).toContain("twitter:title");
    expect(html).toContain("twitter:description");
    expect(html).toContain(`twitter:image" content="${shareImageUrl(slug)}"`);
    expect(html).toContain("1660 S Highway A1A #122");
  });

  it("escapes markup in card text", () => {
    const card = { ...brochureOgCard("hp"), title: `Harbor <script> & "Pine"` };
    const html = withShareMeta("<head></head>", "slug", card);
    expect(html).toContain("Harbor &lt;script&gt; &amp; &quot;Pine&quot;");
    expect(html.includes("<script>")).toBe(false);
  });
});

describe("OG page sources", () => {
  it("allows local book pages and still rejects a foreign host", () => {
    expect(allowedOgPageSrc("/assets/listings/hastings-o6449907/page-01.webp")).toBe(true);
    expect(allowedOgPageSrc("/brochure-demo/out/web/lake-shore-1008/p1.jpg")).toBe(true);
    expect(allowedOgPageSrc("https://evil.example/photo.webp")).toBe(false);
    expect(allowedPhotoSrc("https://evil.example/photo.webp")).toBe(false);
    expect(allowedOgPageSrc("/brochure-demo/out/web/lake-shore-1008/../p1.jpg")).toBe(false);
  });

  it("converts a Hastings cover and the brand mark to PNG data URIs", async () => {
    const cover = await ogPageDataUri("/assets/listings/hastings-o6449907/page-01.webp");
    const mark = await ogBrandMarkDataUri();
    expect(cover.startsWith("data:image/png;base64,")).toBe(true);
    expect(mark.startsWith("data:image/png;base64,")).toBe(true);
    expect(await ogPageDataUri("https://evil.example/photo.webp")).toBe("");
  });

  it("returns an empty peek when page 2 is missing", async () => {
    expect(await ogPageDataUri("/assets/listings/hastings-o6449907/page-99.webp")).toBe("");
    expect(await ogPageDataUri("")).toBe("");
  });

  it("ships static OG fonts ImageResponse can parse", () => {
    for (const file of ["src/fonts/og/Fraunces-Bold.ttf", "src/fonts/og/DMSans-Regular.ttf", "src/fonts/og/DMSans-Bold.ttf"]) {
      expect(readFileSync(file).includes(Buffer.from("fvar"))).toBe(false);
    }
  });
});
