import { describe, expect, it } from "vitest";
import type { Sql } from "./db";
import { listBrochures, listLeads, readCompany } from "./tenant";

function memoryTenant() {
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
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
    throw new Error(text);
  };
  return sql;
}

describe("tenant reads", () => {
  it("returns only the signed-in user's brochures, leads, and company", async () => {
    const sql = memoryTenant();
    expect(await listBrochures(sql, "user_a")).toEqual([
      { id: "book-a", address: "10 Owner Lane", city: "Lake Park, FL", price: "$100,000", kind: "custom", status: "draft" },
    ]);
    expect(await listLeads(sql, "user_a")).toMatchObject([
      { id: "lead-a", name: "Ada", address: "10 Owner Lane" },
    ]);
    expect(await readCompany(sql, "user_a")).toEqual({ name: "Owner Co" });
  });

  it("does not fall back to another user's rows or public sample books", async () => {
    const sql = memoryTenant();
    expect(await listBrochures(sql, "user_b")).toEqual([]);
    expect(await listLeads(sql, "user_b")).toEqual([]);
    expect(await readCompany(sql, "user_b")).toBeNull();
  });
});
