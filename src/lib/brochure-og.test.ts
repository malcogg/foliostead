import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { brochureOgCard, brochureOgCardFromDraft, shareImageUrl, sharePageUrl, withShareMeta } from "./brochure-og";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { sampleEditorPages } from "./editor-pages";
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

  it("builds a Magazine Desk card from a live self-serve book", () => {
    const draft: BrochureDraft = {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      streetAddress: "10 Owner Lane",
      city: "Lake Park, FL",
      price: "$100,000",
      kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      status: "live",
      sourceKind: "manual",
      sourceUrl: "",
      rightsConfirmed: true,
      facts: { ...emptyFacts, beds: "3" },
      photos: [],
      brand: { ...emptyBrand, contactName: "Ada", companyName: "Owner Co" },
      style: {
        layout: "wide",
        theater: true,
        links: true,
        wide: true,
        chapters: true,
        readingLight: true,
        dragTurn: true,
        photoMotion: true,
        format: "flipbook",
        design: "editorial",
        matchingPdf: true,
      },
      pages: sampleEditorPages().slice(0, 2),
    };
    const card = brochureOgCardFromDraft(draft);
    expect(card.title).toBe("10 Owner Lane");
    expect(card.byline).toBe("Ada · Owner Co");
    expect(card.cover).toContain("/assets/listings/lake-shore-1008/");
    expect(card.peek).toContain("/assets/listings/lake-shore-1008/");
  });

  it("drops Brochure, a ZIP-only city, and zero facts from a self-serve card", () => {
    const draft: BrochureDraft = {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      streetAddress: "10 Owner Lane",
      city: "23889",
      price: "$100,000",
      kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      status: "live",
      sourceKind: "manual",
      sourceUrl: "",
      rightsConfirmed: true,
      facts: { ...emptyFacts, beds: "0", baths: "0", sqft: "1200" },
      photos: [],
      brand: { ...emptyBrand, contactName: "Ada", companyName: "Owner Co" },
      style: {
        layout: "wide",
        theater: true,
        links: true,
        wide: true,
        chapters: true,
        readingLight: true,
        dragTurn: true,
        photoMotion: true,
        format: "flipbook",
        design: "editorial",
        matchingPdf: true,
      },
      pages: sampleEditorPages().slice(0, 2),
    };
    const card = brochureOgCardFromDraft(draft);
    expect(card.title).toBe("10 Owner Lane");
    expect(card.detail).toContain("1200 sq ft");
    expect(card.detail).not.toContain("23889");
    expect(card.detail).not.toMatch(/\b0\b/);
    expect(card.title).not.toBe("Brochure");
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
