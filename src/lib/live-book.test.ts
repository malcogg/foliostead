import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts } from "./brochure-draft";
import { brochureOgCardFromDraft } from "./brochure-og";
import type { Row, Sql } from "./db";
import { sampleEditorPages } from "./editor-pages";
import { mintDraftFlipLink, mintFlipLink } from "./flip-link";
import { readLiveBook } from "./live-book";
import { escapeHtml, liveBookHtml } from "./live-book-html";

const SLUG_OWNER = "user_a";

function liveRow(slug: string, status = "live") {
  return {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    street_address: "10 Owner Lane",
    city: "Lake Park, FL",
    price: "$100,000",
    kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    status,
    source_kind: "manual",
    source_url: "",
    rights_confirmed: true,
    facts: { ...emptyFacts, beds: "3", baths: "2", sqft: "1200" },
    photos: [],
    brand: {
      ...emptyBrand,
      contactName: "Ada",
      companyName: "Owner Co",
      colors: { paper: "#F6F5F1", ink: "#0C0D0F", accent: "#2F5D50", muted: "#6B6E73" },
    },
    style: {},
    pages: sampleEditorPages().slice(0, 2).map((page, index) =>
      index === 0
        ? {
            ...page,
            heading: { ...page.heading, text: `Harbor <b>Lane</b>` },
          }
        : page,
    ),
    flip_slug: slug,
    clerk_user_id: SLUG_OWNER,
  };
}

function memorySql(row: ReturnType<typeof liveRow> | null) {
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    if (text.includes("from brochure") && text.includes("flip_slug") && text.includes("status = 'live'")) {
      if (!row || row.flip_slug !== String(values[0] ?? "") || row.status !== "live") return [];
      return [row as unknown as Row];
    }
    throw new Error(text);
  };
  return sql;
}

describe("live book lookup", () => {
  const previous = process.env.FOLIOSTEAD_LINK_SECRET;

  beforeEach(() => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
  });

  afterEach(() => {
    if (previous == null) delete process.env.FOLIOSTEAD_LINK_SECRET;
    else process.env.FOLIOSTEAD_LINK_SECRET = previous;
  });

  it("opens a live version-2 slug and hides a draft row", async () => {
    const slug = mintDraftFlipLink();
    const live = await readLiveBook(memorySql(liveRow(slug)), slug);
    expect(live?.draft.streetAddress).toBe("10 Owner Lane");
    expect(await readLiveBook(memorySql(liveRow(slug, "draft")), slug)).toBeNull();
    expect(await readLiveBook(memorySql(liveRow(slug)), mintFlipLink("a1a3d"))).toBeNull();
    expect(await readLiveBook(null, slug)).toBeNull();
  });
});

describe("live book HTML", () => {
  it("escapes stored text and drops a foreign photo host", async () => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
    const slug = mintDraftFlipLink();
    const book = await readLiveBook(memorySql(liveRow(slug)), slug);
    expect(book).toBeTruthy();
    if (!book) return;
    const html = liveBookHtml({
      ...book,
      pages: book.pages.map((page, index) =>
        index === 0
          ? {
              ...page,
              heading: { ...page.heading, text: `<script>alert(1)</script>` },
              photos: page.photos.map((photo) => ({ ...photo, src: "https://evil.example/photo.webp" })),
            }
          : page,
      ),
    });
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).not.toContain("https://evil.example/photo.webp");
    expect(html).toContain("/assets/listings/lake-shore-1008/");
    expect(escapeHtml(`<"&'>`)).toBe("&lt;&quot;&amp;&#39;&gt;");
  });
});

describe("live OG card", () => {
  it("uses stored address, price, city, and byline", async () => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
    const slug = mintDraftFlipLink();
    const book = await readLiveBook(memorySql(liveRow(slug)), slug);
    expect(book).toBeTruthy();
    if (!book) return;
    const card = brochureOgCardFromDraft(book.draft);
    expect(card.title).toBe("10 Owner Lane");
    expect(card.detail).toContain("$100,000");
    expect(card.detail).toContain("Lake Park, FL");
    expect(card.byline).toBe("Ada · Owner Co");
    expect(card.pages).toBe(2);
    expect(card.cover).toContain("/assets/listings/lake-shore-1008/");
    expect(card.peek).toContain("/assets/listings/lake-shore-1008/");
  });
});
