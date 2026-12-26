import { describe, expect, it } from "vitest";
import {
  createOwnedDraft,
  emptyFacts,
  isDraftId,
  patchOwnedDraft,
  readDraftCreate,
  readDraftPatch,
  readOwnedDraft,
  readPhotos,
  readStyle,
  type DraftBrand,
} from "./brochure-draft";
import { sampleEditorPages } from "./editor-pages";
import type { Sql } from "./db";
import { foliosteadColors } from "./demo/fixtures";

const brand: DraftBrand = {
  companyName: "Owner Co",
  contactName: "Ada",
  contactPhone: "561.555.0100",
  contactEmail: "ada@example.com",
  colors: { ...foliosteadColors },
};

const draftA = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  street_address: "10 Owner Lane",
  city: "Lake Park, FL",
  price: "$100,000",
  kind: "draft-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  status: "draft",
  source_kind: "manual",
  source_url: "",
  rights_confirmed: true,
  facts: { ...emptyFacts, beds: "3" },
  photos: [],
  brand,
  style: {},
  clerk_user_id: "user_a",
};

function memoryDrafts() {
  const companies = new Map<string, { id: string; name: string }>([
    ["user_a", { id: "co-a", name: "Owner Co" }],
  ]);
  const agents = new Map<string, { id: string }>([["user_a", { id: "ag-a" }]]);
  const books = new Map<string, Record<string, unknown>>([[draftA.id, { ...draftA }]]);
  const statements: string[] = [];

  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    statements.push(text);

    if (text.includes("from company") && text.includes("where clerk_user_id")) {
      const row = companies.get(String(values[0] ?? ""));
      return row ? [{ id: row.id }] : [];
    }
    if (text.includes("insert into company")) {
      const userId = String(values[1] ?? "");
      const id = `co-${userId}`;
      companies.set(userId, { id, name: String(values[0] ?? "") });
      return [{ id }];
    }
    if (text.includes("from agent") && text.includes("where clerk_user_id")) {
      const row = agents.get(String(values[0] ?? ""));
      return row ? [{ id: row.id }] : [];
    }
    if (text.includes("insert into agent")) {
      const userId = String(values[5] ?? "");
      const id = `ag-${userId}`;
      agents.set(userId, { id });
      return [{ id }];
    }
    if (text.includes("insert into brochure")) {
      const id = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
      const row = {
        id,
        street_address: values[3],
        price: values[4],
        clerk_user_id: values[5],
        status: "draft",
        city: values[6],
        source_kind: values[7],
        source_url: values[8],
        rights_confirmed: values[9],
        facts: values[10],
        photos: values[11],
        brand: values[12],
        style: values[13],
        kind: values[2],
      };
      books.set(id, row);
      return [row];
    }
    if (text.includes("from brochure") && text.includes("where id =") && text.includes("clerk_user_id")) {
      const id = String(values[0] ?? "");
      const userId = String(values[1] ?? "");
      const row = books.get(id);
      if (!row || row.clerk_user_id !== userId) return [];
      return [row];
    }
    if (text.includes("update brochure") && text.includes("where id =") && text.includes("clerk_user_id")) {
      const id = String(values[10] ?? "");
      const userId = String(values[11] ?? "");
      const row = books.get(id);
      if (!row || row.clerk_user_id !== userId) return [];
      const next = {
        ...row,
        street_address: values[0],
        city: values[1],
        price: values[2],
        rights_confirmed: values[3],
        facts: values[4],
        photos: values[5],
        brand: values[6],
        style: values[7],
        pages: values[8],
        status: values[9],
      };
      books.set(id, next);
      return [next];
    }
    throw new Error(text);
  };

  return { sql, statements, books };
}

describe("owned drafts", () => {
  it("lets the owner read and patch a draft", async () => {
    const db = memoryDrafts();
    const read = await readOwnedDraft(db.sql, draftA.id, "user_a");
    expect(read?.streetAddress).toBe("10 Owner Lane");
    const patched = await patchOwnedDraft(db.sql, draftA.id, "user_a", { price: "$125,000" });
    expect(patched?.price).toBe("$125,000");
    expect(db.statements.some((text) => text.includes("where id =") && text.includes("clerk_user_id"))).toBe(true);
  });

  it("returns nothing for an invalid id without querying", async () => {
    const db = memoryDrafts();
    expect(await readOwnedDraft(db.sql, "not-a-uuid", "user_a")).toBeNull();
    expect(await patchOwnedDraft(db.sql, "lake-shore-1008", "user_a", { price: "$1" })).toBeNull();
    expect(db.statements.some((text) => text.includes("from brochure") || text.includes("update brochure"))).toBe(false);
  });

  it("lets the owner patch pages", async () => {
    const db = memoryDrafts();
    const pages = sampleEditorPages().slice(0, 1);
    const patched = await patchOwnedDraft(db.sql, draftA.id, "user_a", { pages });
    expect(patched?.pages).toHaveLength(1);
    expect(patched?.pages[0]?.heading.text).toBe(pages[0]?.heading.text);
  });

  it("returns nothing when another user reads or patches the draft", async () => {
    const db = memoryDrafts();
    expect(await readOwnedDraft(db.sql, draftA.id, "user_b")).toBeNull();
    expect(await patchOwnedDraft(db.sql, draftA.id, "user_b", { price: "$1" })).toBeNull();
    expect(db.books.get(draftA.id)?.price).toBe("$100,000");
    expect(db.statements.filter((text) => text.includes("from brochure") || text.includes("update brochure")).every((text) => text.includes("clerk_user_id"))).toBe(true);
  });

  it("creates a draft kind that is not a public flipbook kind", async () => {
    const db = memoryDrafts();
    const created = await createOwnedDraft(
      db.sql,
      "user_a",
      {
        streetAddress: "12 New Street",
        city: "",
        price: "",
        sourceKind: "manual",
        sourceUrl: "",
        rightsConfirmed: true,
        facts: emptyFacts,
      },
      brand,
    );
    expect(created.kind.startsWith("draft-")).toBe(true);
    expect(["a1a3d", "ls3d", "hp", "7r", "7r3d", "16ft", "hastings"]).not.toContain(created.kind);
    expect(db.statements.some((text) => text.includes("clerk_user_id is null"))).toBe(false);
  });
});

describe("readDraftPatch", () => {
  it("rejects malformed pages and HTML-shaped junk that fails bounds", () => {
    expect(readDraftPatch({ pages: "nope" })).toBeNull();
    expect(readDraftPatch({ pages: [] })).toBeNull();
    expect(
      readDraftPatch({
        pages: [
          {
            id: "p1",
            layout: "split",
            headerLeft: "<script>alert(1)</script>",
            headerMid: "",
            headerRight: "",
            kicker: "",
            heading: "x".repeat(400),
            body: [],
            photos: [],
            stats: [],
          },
        ],
      }),
    ).toBeNull();
  });

  it("stores cleaned text from a contenteditable-shaped slot", () => {
    const pages = sampleEditorPages().slice(0, 1).map((page) => ({
      ...page,
      heading: { ...page.heading, text: "<b>Hello</b> there" },
    }));
    const patch = readDraftPatch({ pages });
    expect(patch?.pages?.[0]?.heading.text).toBe("Hello there");
    expect(patch?.pages?.[0]?.heading.text.includes("<")).toBe(false);
  });
});

describe("readPhotos", () => {
  it("keeps an allowed Blob src and drops a foreign host", () => {
    expect(
      readPhotos([
        {
          id: "p1",
          name: "Cover",
          chapter: "Arrival",
          cover: true,
          src: "https://abc123.public.blob.vercel-storage.com/brochures/user/book/p1.webp",
        },
      ])[0]?.src,
    ).toBe("https://abc123.public.blob.vercel-storage.com/brochures/user/book/p1.webp");
    expect(
      readPhotos([
        { id: "p2", name: "Other", chapter: "Arrival", cover: false, src: "https://evil.example/photo.webp" },
      ])[0]?.src,
    ).toBeUndefined();
  });
});

describe("readStyle", () => {
  it("defaults missing format and design so existing books stay flipbooks", () => {
    const style = readStyle({});
    expect(style.format).toBe("flipbook");
    expect(style.design).toBe("classic");
    expect(style.pack).toBe("classic");
  });

  it("keeps a stored fold format and design", () => {
    const style = readStyle({ format: "french", design: "coastal" });
    expect(style.format).toBe("french");
    expect(readStyle({ format: "single" }).format).toBe("single");
    expect(style.design).toBe("coastal");
  });
});

describe("draft ids", () => {
  it("accepts a uuid and rejects sample slugs", () => {
    expect(isDraftId("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(true);
    expect(isDraftId("not-a-uuid")).toBe(false);
    expect(isDraftId("local")).toBe(false);
  });
});

describe("readDraftCreate", () => {
  it("rejects a blocked listing host", () => {
    expect(
      readDraftCreate({
        sourceKind: "link",
        sourceUrl: "https://www.zillow.com/homedetails/1",
        rightsConfirmed: true,
        streetAddress: "",
        price: "",
      }),
    ).toBeNull();
  });
});
