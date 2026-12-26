import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { publishOwnedBrochure } from "./brochure-publish";
import type { Row, Sql } from "./db";
import { sampleEditorPages } from "./editor-pages";
import { readDraftFlipLink, readFlipLink } from "./flip-link";

const OWNER = "user_a";
const OTHER = "user_b";
const DRAFT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const BOOK_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

type Book = {
  id: string;
  kind: string;
  clerk_user_id: string | null;
  flip_slug: string | null;
  status: string;
  street_address: string;
  city: string;
  price: string;
  source_kind: string;
  source_url: string;
  rights_confirmed: boolean;
  facts: unknown;
  photos: unknown;
  brand: unknown;
  style: unknown;
  pages: unknown;
};

function seed(id: string, kind: string, owner: string | null): Book {
  return {
    id,
    kind,
    clerk_user_id: owner,
    flip_slug: null,
    status: "draft",
    street_address: "10 Owner Lane",
    city: "Lake Park, FL",
    price: "$100,000",
    source_kind: "manual",
    source_url: "",
    rights_confirmed: true,
    facts: { ...emptyFacts, beds: "3" },
    photos: [
      {
        id: "cover",
        name: "Arrival / Cover",
        chapter: "Arrival / Cover",
        cover: true,
        src: "/assets/listings/lake-shore-1008/living.webp",
      },
    ],
    brand: { ...emptyBrand, contactName: "Ada", companyName: "Owner Co" },
    style: {},
    pages: sampleEditorPages().slice(0, 2),
  };
}

function memorySql(books: Book[]) {
  const rows = new Map(books.map((book) => [book.id, { ...book }]));
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    if (text.includes("from brochure") && text.includes("where id =") && text.includes("clerk_user_id")) {
      const row = rows.get(String(values[0] ?? ""));
      if (!row || row.clerk_user_id !== String(values[1] ?? "")) return [];
      return [row as unknown as Row];
    }
    if (text.includes("select flip_slug") && text.includes("where id =") && text.includes("clerk_user_id")) {
      const row = rows.get(String(values[0] ?? ""));
      if (!row || row.clerk_user_id !== String(values[1] ?? "")) return [];
      return [{ flip_slug: row.flip_slug }];
    }
    if (text.includes("update brochure") && text.includes("flip_slug is null")) {
      const slug = String(values[0] ?? "");
      const id = String(values[1] ?? "");
      const userId = String(values[2] ?? "");
      const row = rows.get(id);
      if (!row || row.clerk_user_id !== userId || row.flip_slug) return [];
      row.flip_slug = slug;
      return [{ flip_slug: slug }];
    }
    if (text.includes("update brochure") && text.includes("status = 'live'")) {
      const id = String(values[0] ?? "");
      const userId = String(values[1] ?? "");
      const row = rows.get(id);
      if (!row || row.clerk_user_id !== userId || !row.flip_slug) return [];
      row.status = "live";
      return [row as unknown as Row];
    }
    if (text.includes("already_paid") || text.includes("credit_spend") || text.includes("credit_ledger") || text.includes("credit_balance")) {
      return [{ already_paid: true, charged: false, available: 1000, credits: 1000 }];
    }
    if (text.includes("from account_profile") || text.includes("insert into account_profile") || text.includes("from company") || text.includes("from agent") || text.includes("insert into company") || text.includes("insert into agent") || text.includes("update company") || text.includes("update agent")) {
      return [];
    }
    if (text.includes("update brochure") && text.includes("pages =")) {
      const id = String(values[10] ?? "");
      const userId = String(values[11] ?? "");
      const row = rows.get(id);
      if (!row || row.clerk_user_id !== userId) return [];
      row.pages = values[8];
      return [row as unknown as Row];
    }
    throw new Error(text);
  };
  return { sql, rows };
}

describe("owner publish", () => {
  const previous = process.env.FOLIOSTEAD_LINK_SECRET;

  beforeEach(() => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
  });

  afterEach(() => {
    if (previous == null) delete process.env.FOLIOSTEAD_LINK_SECRET;
    else process.env.FOLIOSTEAD_LINK_SECRET = previous;
  });

  it("mints one version-2 slug, sets live, and reuses that slug", async () => {
    const db = memorySql([seed(DRAFT_ID, `draft-${DRAFT_ID}`, OWNER)]);
    const first = await publishOwnedBrochure(db.sql, DRAFT_ID, OWNER);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(readDraftFlipLink(first.slug)).toBe(true);
    expect(first.url).toBe(`https://www.foliostead.app/b/${encodeURIComponent(first.slug)}`);
    expect(db.rows.get(DRAFT_ID)?.status).toBe("live");
    expect(db.rows.get(DRAFT_ID)?.flip_slug).toBe(first.slug);

    const second = await publishOwnedBrochure(db.sql, DRAFT_ID, OWNER);
    expect(second).toMatchObject({ ok: true, slug: first.slug });
  });

  it("keeps a Hastings book on its version-1 slug", async () => {
    const db = memorySql([seed(BOOK_ID, "hastings", OWNER)]);
    const result = await publishOwnedBrochure(db.sql, BOOK_ID, OWNER);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(readFlipLink(result.slug)).toBe("hastings");
  });

  it("blocks publish when preflight fails", async () => {
    const unfinished = seed(DRAFT_ID, `draft-${DRAFT_ID}`, OWNER);
    unfinished.street_address = "Untitled draft";
    unfinished.photos = [];
    const db = memorySql([unfinished]);
    const result = await publishOwnedBrochure(db.sql, DRAFT_ID, OWNER);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.status).toBe(400);
    expect(result.error).toBe("preflight");
    expect(db.rows.get(DRAFT_ID)?.status).toBe("draft");
  });

  it("hides another owner's book", async () => {
    const db = memorySql([seed(DRAFT_ID, `draft-${DRAFT_ID}`, OWNER)]);
    const result = await publishOwnedBrochure(db.sql, DRAFT_ID, OTHER);
    expect(result).toEqual({ ok: false, status: 404, error: "not_found" });
    expect(db.rows.get(DRAFT_ID)?.flip_slug).toBeNull();
    expect(db.rows.get(DRAFT_ID)?.status).toBe("draft");
  });
});

describe("publish draft shape", () => {
  it("keeps the returned draft live", async () => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
    const db = memorySql([seed(DRAFT_ID, `draft-${DRAFT_ID}`, OWNER)]);
    const result = await publishOwnedBrochure(db.sql, DRAFT_ID, OWNER);
    expect(result.ok && (result.draft as BrochureDraft).status).toBe("live");
  });
});
