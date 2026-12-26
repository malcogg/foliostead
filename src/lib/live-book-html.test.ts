import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { sampleEditorPages } from "./editor-pages";
import { escapeHtml, lastTurnIndex, leavesHtml, liveBookHtml } from "./live-book-html";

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
  facts: { ...emptyFacts },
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
  pages: [],
  flipSlug: "live-slug",
};

describe("live 3D flipbook HTML", () => {
  it("pairs faces, turns with rotateY, and keeps a closed cover", () => {
    const pages = sampleEditorPages().slice(0, 3);
    const html = liveBookHtml({ slug: "live-slug", draft, pages });
    expect(html).toContain("rotateY(-180deg)");
    expect(html).toContain("backface-visibility:hidden");
    expect(html).toContain("aspect-ratio:17/11");
    expect(html).toContain("Fraunces");
    expect(html).not.toContain(".book::after");
    expect(html).toContain("width:816px;height:1056px");
    expect(html).toContain('class="book closed"');
    expect(html).toContain('data-theater="1"');
    expect(html).toContain('data-drag-turn="1"');
    expect(html).toContain('data-matching-pdf="1"');
    expect(html).toContain("viewport-fit=cover");
    expect(html).toContain("/assets/viewer-chrome.css");
    expect(html).toContain('class="ctrl mob"');
    expect(html).toContain('class="face front"');
    expect(html).toContain('class="face back"');
    expect(html).toContain("ArrowRight");
    expect(html).toContain("pointerup");
    expect(html).not.toContain(".leaf.flipped{opacity:0");
    expect(leavesHtml(["<p>a</p>", "<p>b</p>", "<p>c</p>"]).split('class="leaf"').length - 1).toBe(2);
  });

  it("escapes stored text and drops a foreign photo host", () => {
    const pages = sampleEditorPages().slice(0, 2).map((page, index) =>
      index === 0
        ? {
            ...page,
            heading: { ...page.heading, text: `<script>alert(1)</script>` },
            photos: page.photos.map((photo) => ({ ...photo, src: "https://evil.example/photo.webp" })),
          }
        : page,
    );
    const html = liveBookHtml({ slug: "live-slug", draft, pages });
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).not.toContain("https://evil.example/photo.webp");
    expect(escapeHtml(`<"&'>`)).toBe("&lt;&quot;&amp;&#39;&gt;");
  });

  it("pairs a 5-page book as leaves 0–2 with each page once in order", () => {
    const html = leavesHtml(["P1", "P2", "P3", "P4", "P5"]);
    const leaves = [...html.matchAll(/<div class="leaf"[^>]*>[\s\S]*?<div class="face front">([\s\S]*?)<\/div><div class="face back"([^>]*)>([\s\S]*?)<\/div><\/div>/g)].map(
      (match) => ({
        front: match[1].includes("pg-fit") ? match[1].replace(/^<div class="pg-fit">/, "").replace(/<\/div>$/, "") : null,
        back: match[2].includes("visibility:hidden")
          ? null
          : match[3].replace(/^<div class="pg-fit">/, "").replace(/<\/div>$/, ""),
      }),
    );
    expect(leaves).toEqual([
      { front: "P1", back: "P2" },
      { front: "P3", back: "P4" },
      { front: "P5", back: null },
    ]);
    expect(leaves.flatMap((leaf) => [leaf.front, leaf.back].filter(Boolean))).toEqual(["P1", "P2", "P3", "P4", "P5"]);
    expect(lastTurnIndex(5)).toBe(2);
    expect(lastTurnIndex(4)).toBe(2);
    const book = liveBookHtml({
      slug: "live-slug",
      draft,
      pages: sampleEditorPages().slice(0, 5),
    });
    expect(book).toContain("const last=2");
  });

  it("writes a branded title, favicon, and script-safe JSON-LD from stored facts", () => {
    const html = liveBookHtml({
      slug: "live-slug",
      draft: {
        ...draft,
        streetAddress: `10 Owner <Lane>`,
        facts: { ...draft.facts, description: `Nice house</script><script>alert(1)</script>`, beds: "3" },
      },
      pages: sampleEditorPages().slice(0, 2),
    });
    expect(html).toContain('<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">');
    expect(html).toContain("<title>10 Owner &lt;Lane&gt; — Foliostead</title>");
    expect(html).toContain('<script type="application/ld+json">');
    expect(html).toContain("RealEstateListing");
    expect(html).toContain("CreativeWork");
    expect(html).toContain("\\u003c/script\\u003e");
    expect(html).not.toContain("</script><script>alert(1)</script>");
    const untitled = liveBookHtml({
      slug: "live-slug",
      draft: { ...draft, streetAddress: "" },
      pages: sampleEditorPages().slice(0, 1),
    });
    expect(untitled).toContain("<title>Foliostead</title>");
    expect(untitled).not.toContain("Brochure");
  });

  it("renders each fold format as a print sheet with Outside and Inside", () => {
    for (const format of ["trifold", "gatefold", "double-gatefold", "accordion", "double-parallel", "french"] as const) {
      const html = liveBookHtml({
        slug: "live-slug",
        draft: { ...draft, style: { ...draft.style, format, design: "heritage" } },
        pages: sampleEditorPages().slice(0, 5),
      });
      expect(html).toContain(`data-format="${format}"`);
      expect(html).toContain('data-side-btn="outside"');
      expect(html).toContain('data-side-btn="inside"');
      expect(html).toContain('data-cover="true"');
      expect(html).toContain('<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">');
      expect(html).toContain("<title>10 Owner Lane — Foliostead</title>");
      expect(html).toContain("RealEstateListing");
      expect(html).not.toContain('class="book closed"');
    }
  });

  it("renders the single-page format as a desktop sheet and a native mobile page", () => {
    const html = liveBookHtml({
      slug: "live-slug",
      draft: { ...draft, style: { ...draft.style, format: "single" } },
      pages: sampleEditorPages(),
    });
    expect(html).toContain('data-format="single"');
    expect(html).toContain('data-device="desktop"');
    expect(html).toContain('data-device="mobile"');
    expect(html).not.toContain('class="book closed"');
  });

  it("renders the new page layouts in the live book", () => {
    const base = sampleEditorPages()[0];
    const html = liveBookHtml({
      slug: "live-slug",
      draft,
      pages: [
        { ...base, id: "c1", layout: "cover" },
        { ...base, id: "g1", layout: "gallery", photos: [...base.photos, ...base.photos].slice(0, 2) },
        { ...base, id: "b1", layout: "back", photos: [] },
      ],
    });
    expect(html).toContain('data-layout="cover"');
    expect(html).toContain('data-layout="gallery"');
    expect(html).toContain('data-layout="back"');
  });

  it("prints slot size and design tokens on the live page", () => {
    const pages = sampleEditorPages().slice(0, 1).map((page) => ({
      ...page,
      heading: { ...page.heading, size: 2 },
    }));
    const html = liveBookHtml({
      slug: "live-slug",
      draft: { ...draft, style: { ...draft.style, design: "minimal" } },
      pages,
    });
    expect(html).toContain("font-size:1.24em");
    expect(html).toContain("background:#FFFFFF");
    expect(html).toContain('data-design="minimal"');
    expect(html).toContain(".pg[data-design=minimal]");
  });

  it("paints each style pack on the live book without a second listing copy", () => {
    const pages = sampleEditorPages().slice(0, 1);
    for (const pack of ["classic", "flagship", "forma", "gallery", "heritage"] as const) {
      const html = liveBookHtml({
        slug: "live-slug",
        draft: { ...draft, style: { ...draft.style, design: pack, pack } },
        pages,
      });
      expect(html).toContain(`data-pack="${pack}"`);
      expect(html).toContain("10 Owner Lane");
    }
    const forma = liveBookHtml({
      slug: "live-slug",
      draft: { ...draft, style: { ...draft.style, design: "forma", pack: "forma" } },
      pages,
    });
    expect(forma).toContain("#F7F4EF");
    expect(forma).toContain("Playfair Display");
    expect(forma).not.toContain("xAI");
  });

  it("prints the full company name and keeps bleed to the first photo", () => {
    const base = sampleEditorPages()[0]!;
    const pages = [
      {
        ...base,
        layout: "bleed" as const,
        headerLeft: { ...base.headerLeft, text: "Active Life Properties" },
        photos: [
          base.photos[0]!,
          { ...base.photos[0]!, src: "/assets/listings/lake-shore-1008/kitchen.webp" },
        ],
      },
    ];
    const html = liveBookHtml({ slug: "live-slug", draft, pages });
    expect(html).toContain("<b>Active Life Properties</b>");
    expect(html).not.toContain(">Brochure<");
    expect(html).toContain("/assets/listings/lake-shore-1008/living.webp");
    expect(html).not.toContain("/assets/listings/lake-shore-1008/kitchen.webp");
  });
});
