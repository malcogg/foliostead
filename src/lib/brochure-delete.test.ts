import { afterEach, describe, expect, it, vi } from "vitest";
import { emptyBrand, emptyFacts } from "./brochure-draft";
import { blobPhotoUrls, deleteOwnedBrochure, isBlobPhotoUrl } from "./brochure-delete";
import type { Row, Sql } from "./db";
import { sampleEditorPages } from "./editor-pages";

const OWNER = "user_a";
const OTHER = "user_b";
const DRAFT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const BLOB = "https://abc123.public.blob.vercel-storage.com/brochures/user/book/p1.webp";
const LOCAL = "/assets/listings/lake-shore-1008/living.webp";

const del = vi.fn();

vi.mock("@vercel/blob", () => ({
  del: (...args: unknown[]) => del(...args),
}));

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

function seed(owner: string | null, photos: unknown, pages: unknown): Book {
  return {
    id: DRAFT_ID,
    kind: `draft-${DRAFT_ID}`,
    clerk_user_id: owner,
    flip_slug: "live-slug",
    status: "live",
    street_address: "10 Owner Lane",
    city: "Lake Park, FL",
    price: "$100,000",
    source_kind: "manual",
    source_url: "",
    rights_confirmed: true,
    facts: { ...emptyFacts, beds: "3" },
    photos,
    brand: { ...emptyBrand, contactName: "Ada", companyName: "Owner Co" },
    style: {},
    pages,
  };
}

function memorySql(book: Book | null) {
  const row = book ? { ...book } : null;
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    if (text.startsWith("delete from lead") || text.startsWith("delete from share") || text.startsWith("delete from view_event") || text.startsWith("delete from addon_job")) {
      return [];
    }
    if (text.startsWith("delete from brochure") && text.includes("clerk_user_id")) {
      if (!row || row.id !== String(values[0] ?? "") || row.clerk_user_id !== String(values[1] ?? "")) return [];
      const gone = { id: row.id };
      Object.assign(row, { clerk_user_id: null });
      return [gone];
    }
    if (text.includes("from brochure") && text.includes("where id =") && text.includes("clerk_user_id")) {
      if (!row || row.id !== String(values[0] ?? "") || row.clerk_user_id !== String(values[1] ?? "")) return [];
      return [row as unknown as Row];
    }
    throw new Error(text);
  };
  return { sql, row };
}

describe("blob photo urls", () => {
  it("keeps public Blob URLs and drops local listing paths", () => {
    expect(isBlobPhotoUrl(BLOB)).toBe(true);
    expect(isBlobPhotoUrl(LOCAL)).toBe(false);
    expect(
      blobPhotoUrls({
        photos: [
          { id: "p1", name: "Blob", chapter: "Gallery", cover: true, src: BLOB },
          { id: "p2", name: "Local", chapter: "Gallery", cover: false, src: LOCAL },
        ],
        pages: sampleEditorPages().slice(0, 1),
      }),
    ).toEqual([BLOB]);
  });
});

describe("owner delete", () => {
  const previous = process.env.BLOB_READ_WRITE_TOKEN;

  afterEach(() => {
    del.mockReset();
    if (previous == null) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = previous;
  });

  it("deletes the owner row and skips a missing blob", async () => {
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test";
    del.mockRejectedValueOnce(new Error("not found"));
    const pages = sampleEditorPages().slice(0, 1).map((page) => ({
      ...page,
      photos: page.photos.map((photo) => ({ ...photo, src: BLOB })),
    }));
    const db = memorySql(
      seed(OWNER, [{ id: "p1", name: "Blob", chapter: "Gallery", cover: true, src: BLOB }], pages),
    );
    await expect(deleteOwnedBrochure(db.sql, DRAFT_ID, OWNER)).resolves.toBe(true);
    expect(db.row?.clerk_user_id).toBeNull();
    expect(del).toHaveBeenCalledWith(BLOB, { token: "vercel_blob_rw_test" });
  });

  it("does not delete another owner's brochure", async () => {
    const db = memorySql(seed(OWNER, [], []));
    await expect(deleteOwnedBrochure(db.sql, DRAFT_ID, OTHER)).resolves.toBe(false);
    expect(db.row?.clerk_user_id).toBe(OWNER);
    expect(del).not.toHaveBeenCalled();
  });
});
