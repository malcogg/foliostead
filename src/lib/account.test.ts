import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readBrandWrite,
  readSettingsWrite,
  saveBrand,
  saveSettings,
  syncCompanyName,
} from "./account";
import type { Sql } from "./db";
import { foliosteadColors } from "./demo/fixtures";

const brandBody = {
  companyName: "Owner Co",
  contactName: "Ada",
  contactEmail: "ada@example.com",
  contactPhone: "561.555.0100",
  colors: { ...foliosteadColors },
  lockBrand: true,
  agentsEditContact: false,
};

const settingsBody = {
  companyName: "Owner Co",
  industry: "Real estate",
  timezone: "America/New_York",
  customDomain: "brochures.example.com",
  notify: {
    lead: { email: true, inApp: false },
    showing: { email: true, inApp: true },
    open: { email: false, inApp: true },
    job: { email: true, inApp: true },
    digest: { email: true, inApp: true },
    balance: { email: true, inApp: true },
  },
};

function memoryAccount() {
  const profiles = new Map<string, Record<string, unknown>>();
  const companies = new Map<string | null, { id: string; name: string }>([
    [null, { id: "public", name: "Active Life Properties, LLC" }],
  ]);
  const statements: string[] = [];
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    statements.push(text);
    if (text.includes("from account_profile")) {
      const userId = String(values[0] ?? "");
      const row = profiles.get(userId);
      return row ? [row] : [];
    }
    if (text.includes("insert into account_profile")) {
      const userId = String(values[0] ?? "");
      const current = profiles.get(userId) ?? { clerk_user_id: userId };
      if (text.includes("contact_name")) {
        profiles.set(userId, {
          ...current,
          company_name: values[1],
          contact_name: values[2],
          contact_email: values[3],
          contact_phone: values[4],
          color_paper: values[5],
          color_ink: values[6],
          color_accent: values[7],
          color_muted: values[8],
          lock_brand: values[9],
          agents_edit_contact: values[10],
        });
      } else {
        profiles.set(userId, {
          ...current,
          company_name: values[1],
          industry: values[2],
          timezone: values[3],
          custom_domain: values[4],
          notify: values[5],
        });
      }
      return [];
    }
    if (text.includes("from company") && text.includes("where clerk_user_id")) {
      const userId = String(values[0] ?? "");
      const row = companies.get(userId);
      return row ? [{ id: row.id }] : [];
    }
    if (text.includes("update company")) {
      const name = String(values[0] ?? "");
      const userId = String(values[1] ?? "");
      const row = companies.get(userId);
      if (row) companies.set(userId, { ...row, name });
      return [];
    }
    if (text.includes("insert into company")) {
      const name = String(values[0] ?? "");
      const userId = String(values[1] ?? "");
      companies.set(userId, { id: userId, name });
      return [];
    }
    throw new Error(text);
  };
  return { sql, profiles, companies, statements };
}

describe("account validation", () => {
  it("accepts a complete brand and settings body", () => {
    expect(readBrandWrite(brandBody)?.companyName).toBe("Owner Co");
    expect(readSettingsWrite(settingsBody)?.customDomain).toBe("brochures.example.com");
  });

  it("rejects bad hex, long text, bad email, and unknown notify keys", () => {
    expect(readBrandWrite({ ...brandBody, colors: { ...foliosteadColors, accent: "orange" } })).toBeNull();
    expect(readBrandWrite({ ...brandBody, companyName: "x".repeat(81) })).toBeNull();
    expect(readBrandWrite({ ...brandBody, contactEmail: "not-an-email" })).toBeNull();
    expect(readSettingsWrite({ ...settingsBody, notify: { other: { email: true, inApp: true } } })).toBeNull();
    expect(readSettingsWrite({ ...settingsBody, customDomain: "https://example.com" })).toBeNull();
  });
});

describe("account upserts", () => {
  it("writes only the signed-in user's profile and company", async () => {
    const db = memoryAccount();
    const brand = readBrandWrite(brandBody);
    const settings = readSettingsWrite(settingsBody);
    if (!brand || !settings) throw new Error("fixture");
    await saveBrand(db.sql, "user_a", brand);
    await saveSettings(db.sql, "user_a", settings);
    expect(db.profiles.get("user_a")?.company_name).toBe("Owner Co");
    expect(db.profiles.has("user_b")).toBe(false);
    expect(db.companies.get("user_a")?.name).toBe("Owner Co");
    expect(db.companies.get(null)?.name).toBe("Active Life Properties, LLC");
  });

  it("never updates a company row whose clerk_user_id is null", async () => {
    const db = memoryAccount();
    await syncCompanyName(db.sql, "user_a", "Owner Co");
    expect(db.statements.some((text) => text.includes("clerk_user_id is null"))).toBe(false);
    expect(db.statements.filter((text) => text.includes("update company")).every((text) => text.includes("where clerk_user_id"))).toBe(
      true,
    );
    expect(db.companies.get(null)?.name).toBe("Active Life Properties, LLC");
  });
});

const saved = {
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY,
};

afterEach(() => {
  if (saved.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === undefined) delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  else process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = saved.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (saved.CLERK_SECRET_KEY === undefined) delete process.env.CLERK_SECRET_KEY;
  else process.env.CLERK_SECRET_KEY = saved.CLERK_SECRET_KEY;
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("account routes", () => {
  it("returns JSON 401 when Clerk is on and the caller is signed out", async () => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_account";
    process.env.CLERK_SECRET_KEY = "sk_test_account";
    vi.doMock("@clerk/nextjs/server", () => ({
      auth: async () => ({ userId: null }),
    }));
    const brand = await import("@/app/api/account/brand/route");
    const settings = await import("@/app/api/account/settings/route");
    const brandRes = await brand.PUT(new Request("https://www.foliostead.app/api/account/brand", { method: "PUT", body: "{}" }));
    const settingsRes = await settings.PUT(
      new Request("https://www.foliostead.app/api/account/settings", { method: "PUT", body: "{}" }),
    );
    expect(brandRes.status).toBe(401);
    expect(settingsRes.status).toBe(401);
    expect(await brandRes.json()).toEqual({ ok: false, error: "unauthorized" });
    expect(await settingsRes.json()).toEqual({ ok: false, error: "unauthorized" });
  });
});
