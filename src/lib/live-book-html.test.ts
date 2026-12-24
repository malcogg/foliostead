import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { sampleEditorPages } from "./editor-pages";
import { escapeHtml, leavesHtml, liveBookHtml } from "./live-book-html";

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
    expect(html).toContain('class="book closed"');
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
});
