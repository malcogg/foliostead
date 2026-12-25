import { describe, expect, it } from "vitest";
import type { Sql } from "./db";
import {
  brochureCardMedia,
  listAddonJobs,
  listBrochures,
  listLeads,
  listNotificationReads,
  listNotices,
  listViewEvents,
  markNotificationsRead,
  readCompany,
  readNoticeKeys,
} from "./tenant";

function memoryTenant() {
  const reads = new Map<string, Set<string>>();
  const statements: string[] = [];
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    statements.push(text);
    const userId = String(values[0] ?? "");
    if (text.includes("from brochure") && text.includes("where clerk_user_id")) {
      if (userId !== "user_a") return [];
      return [
        {
          id: "book-a",
          street_address: "10 Owner Lane",
          city: "Lake Park, FL",
          price: "$100,000",
          kind: "custom",
          status: "draft",
        },
      ];
    }
    if (text.includes("from lead") && text.includes("b.clerk_user_id")) {
      if (userId !== "user_a") return [];
      return [
        {
          id: "lead-a",
          kind: "info",
          name: "Ada",
          email: "ada@example.com",
          phone: "5615550100",
          showing: "",
          status: "saved",
          created_at: "2026-12-18T15:00:00.000Z",
          street_address: "10 Owner Lane",
        },
      ];
    }
    if (text.includes("from company") && text.includes("where clerk_user_id")) {
      if (userId !== "user_a") return [];
      return [{ name: "Owner Co" }];
    }
    if (text.includes("from view_event") && text.includes("where clerk_user_id")) {
      if (userId !== "user_a") return [];
      return [
        {
          id: "view-a",
          brochure_id: "book-a",
          kind: "view",
          chapter: "",
          feature: "",
          source: "Email",
          device: "Phone",
          duration_ms: 120000,
          created_at: "2026-12-18T15:00:00.000Z",
        },
      ];
    }
    if (text.includes("from addon_job") && text.includes("where clerk_user_id")) {
      if (userId !== "user_a") return [];
      return [
        {
          id: "job-a",
          brochure_id: "book-a",
          space: "Living",
          step: "Atlas · draft",
          status: "ready",
          notes: "38 frames",
          cost_credits: 50,
          updated_at: "2026-12-18T15:00:00.000Z",
        },
      ];
    }
    if (text.includes("from notification_read") && text.includes("where clerk_user_id")) {
      return [...(reads.get(userId) ?? [])].map((notice_key) => ({ notice_key }));
    }
    if (text.includes("insert into notification_read")) {
      const owner = String(values[0] ?? "");
      const key = String(values[1] ?? "");
      const set = reads.get(owner) ?? new Set<string>();
      set.add(key);
      reads.set(owner, set);
      return [];
    }
    if (text.includes("from credit_ledger") && text.includes("where clerk_user_id")) {
      if (userId !== "user_a") return [];
      return [{ stripe_session_id: "cs_a", credits: 200, created_at: "2026-12-18T15:00:00.000Z" }];
    }
    throw new Error(text);
  };
  return { sql, statements, reads };
}

describe("brochure cards", () => {
  it("uses the Hastings finished-book cover and page count", () => {
    expect(
      brochureCardMedia({
        id: "e8adc996-93f4-42f9-b63f-000aa2070a73",
        streetAddress: "Hastings",
        city: "Hastings, FL",
        price: "$8,000",
        pages: [],
        photos: [],
        facts: {},
        brand: {},
      }),
    ).toEqual({
      pages: 9,
      photo: "/assets/listings/hastings-o6449907/page-01.webp",
    });
  });
});

describe("tenant reads", () => {
  it("returns only the signed-in user's brochures, leads, and company", async () => {
    const { sql } = memoryTenant();
    expect(await listBrochures(sql, "user_a")).toEqual([
      {
        id: "book-a",
        address: "10 Owner Lane",
        city: "Lake Park, FL",
        price: "$100,000",
        kind: "custom",
        status: "draft",
        pages: 2,
        photo: "",
        flipSlug: null,
      },
    ]);
    expect(await listLeads(sql, "user_a")).toMatchObject([
      { id: "lead-a", name: "Ada", address: "10 Owner Lane" },
    ]);
    expect(await readCompany(sql, "user_a")).toEqual({ name: "Owner Co" });
  });

  it("does not fall back to another user's rows or public sample books", async () => {
    const { sql } = memoryTenant();
    expect(await listBrochures(sql, "user_b")).toEqual([]);
    expect(await listLeads(sql, "user_b")).toEqual([]);
    expect(await readCompany(sql, "user_b")).toBeNull();
  });

  it("returns only the signed-in user's views, jobs, and notices", async () => {
    const { sql } = memoryTenant();
    expect(await listViewEvents(sql, "user_a")).toMatchObject([{ id: "view-a", brochureId: "book-a" }]);
    expect(await listAddonJobs(sql, "user_a")).toMatchObject([{ id: "job-a", space: "Living", costCredits: 50 }]);
    const notices = await listNotices(sql, "user_a");
    expect(notices.map((notice) => notice.key)).toEqual(["lead:lead-a", "job:job-a", "ledger:cs_a", "views:book-a"]);
    expect(notices.find((notice) => notice.pane === "billing")?.title).toBe("+200 credits");
  });

  it("does not return another user's views, jobs, or notices", async () => {
    const { sql } = memoryTenant();
    expect(await listViewEvents(sql, "user_b")).toEqual([]);
    expect(await listAddonJobs(sql, "user_b")).toEqual([]);
    expect(await listNotices(sql, "user_b")).toEqual([]);
    expect(await listNotificationReads(sql, "user_b")).toEqual([]);
  });
});

describe("notification_read writes", () => {
  it("marks notices read only for the signed-in clerk_user_id", async () => {
    const db = memoryTenant();
    await markNotificationsRead(db.sql, "user_a", ["lead:lead-a", "job:job-a"]);
    expect(await listNotificationReads(db.sql, "user_a")).toEqual(["lead:lead-a", "job:job-a"]);
    expect(await listNotificationReads(db.sql, "user_b")).toEqual([]);
    expect(db.statements.filter((text) => text.includes("insert into notification_read")).every((text) => text.includes("clerk_user_id"))).toBe(
      true,
    );
    const notices = await listNotices(db.sql, "user_a");
    expect(notices.find((notice) => notice.key === "lead:lead-a")?.read).toBe(true);
    expect(notices.find((notice) => notice.key === "ledger:cs_a")?.read).toBe(false);
  });

  it("does not let another user mark the first user's notices", async () => {
    const db = memoryTenant();
    await markNotificationsRead(db.sql, "user_a", ["lead:lead-a"]);
    await markNotificationsRead(db.sql, "user_b", ["lead:lead-a"]);
    expect(await listNotificationReads(db.sql, "user_a")).toEqual(["lead:lead-a"]);
    expect(await listNotificationReads(db.sql, "user_b")).toEqual(["lead:lead-a"]);
    expect(db.reads.get("user_a")?.has("lead:lead-a")).toBe(true);
    expect(db.reads.get("user_b")?.has("lead:lead-a")).toBe(true);
    expect(db.reads.get("user_a")).not.toBe(db.reads.get("user_b"));
  });
});

describe("readNoticeKeys", () => {
  it("rejects a body that tries to set another user", () => {
    expect(readNoticeKeys({ keys: ["lead:lead-a"], clerk_user_id: "user_b" })).toEqual(["lead:lead-a"]);
    expect(readNoticeKeys({ keys: [] })).toBeNull();
    expect(readNoticeKeys({ keys: ["bad key"] })).toBeNull();
  });
});
