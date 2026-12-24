import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyBrand, emptyFacts } from "@/lib/brochure-draft";
import type { Row, Sql } from "@/lib/db";
import { sampleEditorPages } from "@/lib/editor-pages";

const OWNER = "user_a";
const OTHER = "user_b";
const DRAFT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const brochureUser = vi.fn();
const getSql = vi.fn();

vi.mock("@/lib/brochure-route", async () => {
  const actual = await vi.importActual<typeof import("@/lib/brochure-route")>("@/lib/brochure-route");
  return {
    ...actual,
    brochureUser: () => brochureUser(),
  };
});

vi.mock("@/lib/db", () => ({
  getSql: () => getSql(),
}));

vi.mock("@vercel/blob", () => ({
  del: vi.fn(),
}));

function book(owner: string) {
  return {
    id: DRAFT_ID,
    kind: `draft-${DRAFT_ID}`,
    clerk_user_id: owner,
    flip_slug: null,
    status: "draft",
    street_address: "10 Owner Lane",
    city: "Lake Park, FL",
    price: "$100,000",
    source_kind: "manual",
    source_url: "",
    rights_confirmed: true,
    facts: { ...emptyFacts },
    photos: [],
    brand: { ...emptyBrand },
    style: {},
    pages: sampleEditorPages().slice(0, 1),
  };
}

function memorySql(owner: string | null) {
  const row = owner ? book(owner) : null;
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    if (
      text.startsWith("delete from lead") ||
      text.startsWith("delete from share") ||
      text.startsWith("delete from view_event") ||
      text.startsWith("delete from addon_job")
    ) {
      return [];
    }
    if (text.startsWith("delete from brochure") && text.includes("clerk_user_id")) {
      if (!row || row.id !== String(values[0] ?? "") || row.clerk_user_id !== String(values[1] ?? "")) return [];
      row.clerk_user_id = "";
      return [{ id: row.id }];
    }
    if (text.includes("from brochure") && text.includes("where id =") && text.includes("clerk_user_id")) {
      if (!row || row.id !== String(values[0] ?? "") || row.clerk_user_id !== String(values[1] ?? "")) return [];
      return [row as unknown as Row];
    }
    throw new Error(text);
  };
  return sql;
}

describe("DELETE /api/brochures/[id]", () => {
  beforeEach(() => {
    brochureUser.mockReset();
    getSql.mockReset();
  });

  it("returns 401 when the caller is signed out", async () => {
    const { DELETE } = await import("./route");
    const { brochureJson } = await import("@/lib/brochure-route");
    brochureUser.mockResolvedValue(brochureJson({ ok: false, error: "unauthorized" }, 401));
    const response = await DELETE(new Request("http://local/api/brochures/" + DRAFT_ID, { method: "DELETE" }), {
      params: Promise.resolve({ id: DRAFT_ID }),
    });
    expect(response.status).toBe(401);
    expect(getSql).not.toHaveBeenCalled();
  });

  it("returns 404 for another user's brochure", async () => {
    const { DELETE } = await import("./route");
    brochureUser.mockResolvedValue({ userId: OTHER });
    getSql.mockReturnValue(memorySql(OWNER));
    const response = await DELETE(new Request("http://local/api/brochures/" + DRAFT_ID, { method: "DELETE" }), {
      params: Promise.resolve({ id: DRAFT_ID }),
    });
    expect(response.status).toBe(404);
  });

  it("returns 200 when the owner deletes the brochure", async () => {
    const { DELETE } = await import("./route");
    brochureUser.mockResolvedValue({ userId: OWNER });
    getSql.mockReturnValue(memorySql(OWNER));
    const response = await DELETE(new Request("http://local/api/brochures/" + DRAFT_ID, { method: "DELETE" }), {
      params: Promise.resolve({ id: DRAFT_ID }),
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });
});
