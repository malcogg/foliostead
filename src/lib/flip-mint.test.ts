import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Row, Sql } from "./db";
import { mintFlipbook, SAMPLE_MINT_HOURLY_CAP } from "./flip-mint";
import { readFlipLink } from "./flip-link";

const OWNER = "user_a";
const OTHER = "user_b";
const BOOK_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const DRAFT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

type Book = {
  id: string;
  kind: string;
  clerk_user_id: string | null;
  flip_slug: string | null;
};

function memorySql(seed?: { books?: Book[]; mints?: number }) {
  const books = new Map<string, Book>(
    (seed?.books ?? [
      { id: BOOK_ID, kind: "hastings", clerk_user_id: OWNER, flip_slug: null },
      { id: DRAFT_ID, kind: "draft-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", clerk_user_id: OWNER, flip_slug: null },
    ]).map((book) => [book.id, { ...book }]),
  );
  let mints = seed?.mints ?? 0;
  const statements: string[] = [];

  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    statements.push(text);

    if (text.includes("insert into mint_ip")) {
      if (mints >= SAMPLE_MINT_HOURLY_CAP) return [];
      mints += 1;
      return [{ ip_hash: values[0] }];
    }
    if (text.includes("from brochure") && text.includes("where id =") && !text.includes("and clerk_user_id")) {
      const row = books.get(String(values[0] ?? ""));
      return row ? [row as unknown as Row] : [];
    }
    if (text.includes("from brochure") && text.includes("where kind =") && text.includes("clerk_user_id =")) {
      const kind = String(values[0] ?? "");
      const userId = String(values[1] ?? "");
      const row = [...books.values()].find((book) => book.kind === kind && book.clerk_user_id === userId);
      return row ? [row as unknown as Row] : [];
    }
    if (text.includes("from brochure") && text.includes("where kind =") && text.includes("clerk_user_id is not null")) {
      const kind = String(values[0] ?? "");
      const row = [...books.values()].find((book) => book.kind === kind && book.clerk_user_id);
      return row ? [{ id: row.id }] : [];
    }
    if (text.includes("update brochure") && text.includes("flip_slug is null")) {
      const slug = String(values[0] ?? "");
      const id = String(values[1] ?? "");
      const userId = String(values[2] ?? "");
      const row = books.get(id);
      if (!row || row.clerk_user_id !== userId || row.flip_slug) return [];
      row.flip_slug = slug;
      return [{ flip_slug: slug }];
    }
    if (text.includes("select flip_slug") && text.includes("where id =") && text.includes("clerk_user_id")) {
      const id = String(values[0] ?? "");
      const userId = String(values[1] ?? "");
      const row = books.get(id);
      if (!row || row.clerk_user_id !== userId) return [];
      return [{ flip_slug: row.flip_slug }];
    }
    throw new Error(text);
  };

  return { sql, books, statements, mintCount: () => mints };
}

const base = {
  clerkOn: true,
  userId: OWNER,
  ipHash: "ip-hash",
};

describe("flipbook mint lock", () => {
  const previous = process.env.FOLIOSTEAD_LINK_SECRET;

  beforeEach(() => {
    process.env.FOLIOSTEAD_LINK_SECRET = "0123456789abcdef0123456789abcdef";
  });

  afterEach(() => {
    if (previous == null) delete process.env.FOLIOSTEAD_LINK_SECRET;
    else process.env.FOLIOSTEAD_LINK_SECRET = previous;
  });

  it("rejects a signed-out Hastings mint", async () => {
    const db = memorySql();
    const result = await mintFlipbook({
      ...base,
      userId: null,
      sql: db.sql,
      body: { kind: "hastings" },
    });
    expect(result).toEqual({ ok: false, status: 401, error: "unauthorized" });
    expect(db.books.get(BOOK_ID)?.flip_slug).toBeNull();
  });

  it("rejects a signed-in user who does not own Hastings", async () => {
    const db = memorySql();
    const result = await mintFlipbook({
      ...base,
      userId: OTHER,
      sql: db.sql,
      body: { kind: "hastings" },
    });
    expect(result).toEqual({ ok: false, status: 403, error: "forbidden" });
    expect(db.books.get(BOOK_ID)?.flip_slug).toBeNull();
  });

  it("lets the owner mint once and then returns the stored slug", async () => {
    const db = memorySql();
    const first = await mintFlipbook({
      ...base,
      sql: db.sql,
      body: { brochureId: BOOK_ID },
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(readFlipLink(first.slug)).toBe("hastings");
    expect(db.books.get(BOOK_ID)?.flip_slug).toBe(first.slug);

    const second = await mintFlipbook({
      ...base,
      sql: db.sql,
      body: { kind: "hastings" },
    });
    expect(second).toEqual(first);
    expect(db.statements.filter((text) => text.includes("update brochure")).length).toBe(1);
  });

  it("keeps one slug when two owner mints race", async () => {
    const db = memorySql();
    const [left, right] = await Promise.all([
      mintFlipbook({ ...base, sql: db.sql, body: { brochureId: BOOK_ID } }),
      mintFlipbook({ ...base, sql: db.sql, body: { brochureId: BOOK_ID } }),
    ]);
    expect(left.ok && right.ok).toBe(true);
    if (!left.ok || !right.ok) return;
    expect(left.slug).toBe(right.slug);
    expect(db.books.get(BOOK_ID)?.flip_slug).toBe(left.slug);
  });

  it("refuses a draft brochure id", async () => {
    const db = memorySql();
    const result = await mintFlipbook({
      ...base,
      sql: db.sql,
      body: { brochureId: DRAFT_ID },
    });
    expect(result).toEqual({ ok: false, status: 400, error: "unknown brochure" });
  });

  it("still mints a public sample and then rate-limits that IP", async () => {
    const db = memorySql({ mints: 0 });
    const first = await mintFlipbook({
      ...base,
      userId: null,
      sql: db.sql,
      body: { kind: "a1a3d" },
    });
    expect(first.ok).toBe(true);
    if (first.ok) expect(readFlipLink(first.slug)).toBe("a1a3d");

    const limited = memorySql({ mints: SAMPLE_MINT_HOURLY_CAP });
    const blocked = await mintFlipbook({
      ...base,
      userId: null,
      sql: limited.sql,
      body: { kind: "ls3d" },
    });
    expect(blocked).toEqual({ ok: false, status: 429, error: "rate_limit" });
  });

  it("mints a sample without a database so keyless CI stays open", async () => {
    const result = await mintFlipbook({
      ...base,
      clerkOn: false,
      userId: null,
      sql: null,
      body: { kind: "a1a3d" },
    });
    expect(result.ok).toBe(true);
  });

  it("does not mint Hastings on the public sample path", async () => {
    const db = memorySql();
    const result = await mintFlipbook({
      ...base,
      clerkOn: false,
      userId: null,
      sql: db.sql,
      body: { kind: "hastings" },
    });
    expect(result).toEqual({ ok: false, status: 503, error: "not_connected" });
  });
});
