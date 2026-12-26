import { afterEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import { formatCredits, grantCredits, readCreditAccount, spendPublishCredits } from "./credits";
import { emailHasUnlimitedCredits } from "./unlimited-credits";
import type { Sql } from "./db";
import {
  appOrigin,
  checkoutLineItem,
  checkoutSessionParams,
  findPack,
  grantDecision,
  readPackChoice,
  verifyStripeEvent,
} from "./payments";

const saved = {
  STRIPE_PRICE_10: process.env.STRIPE_PRICE_10,
};

afterEach(() => {
  if (saved.STRIPE_PRICE_10 === undefined) delete process.env.STRIPE_PRICE_10;
  else process.env.STRIPE_PRICE_10 = saved.STRIPE_PRICE_10;
});

describe("formatCredits", () => {
  it("spells out credit and credits", () => {
    expect(formatCredits(0).label).toBe("0 credits");
    expect(formatCredits(1).label).toBe("1 credit");
    expect(formatCredits(1000).label).toBe("1,000 credits");
  });
});

const paid = {
  id: "cs_test_1",
  payment_status: "paid",
  currency: "usd",
  amount_total: 1000,
  client_reference_id: "user_1",
  metadata: { clerkUserId: "user_1", packUsd: "10", credits: "1000" },
};

function memoryCredits() {
  const ledger = new Map<string, { userId: string; usd: number; credits: number }>();
  const balances = new Map<string, number>();
  const spends = new Map<string, { userId: string; brochureId: string; credits: number }>();
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    if (text.includes("already_paid")) {
      const userId = String(values[0]);
      const brochureId = String(values.find((value) => /^[0-9a-f-]{36}$/i.test(String(value))) ?? "");
      const granted = [...ledger.values()].filter((row) => row.userId === userId).reduce((sum, row) => sum + row.credits, 0);
      const spent = [...spends.values()].filter((row) => row.userId === userId).reduce((sum, row) => sum + row.credits, 0);
      const available = granted - spent;
      const already = spends.has(`${brochureId}:publish`);
      if (already) return [{ already_paid: true, charged: false, available }];
      if (available < 1000) return [{ already_paid: false, charged: false, available }];
      spends.set(`${brochureId}:publish`, { userId, brochureId, credits: 1000 });
      balances.set(userId, available - 1000);
      return [{ already_paid: false, charged: true, available }];
    }
    if (text.includes("insert into credit_ledger")) {
      const userId = String(values[0]);
      const sessionId = String(values[1]);
      const usd = Number(values[2]);
      const credits = Number(values[3]);
      if (ledger.has(sessionId)) return [];
      ledger.set(sessionId, { userId, usd, credits });
      balances.set(userId, (balances.get(userId) ?? 0) + credits);
      return [{ clerk_user_id: userId }];
    }
    if (text.includes("insert into credit_balance") && text.includes("on conflict") && text.includes("updated_at = now()")) {
      const userId = String(values[0]);
      if (!balances.has(userId)) balances.set(userId, 0);
      return [{ clerk_user_id: userId }];
    }
    if (text.includes("from credit_spend") && text.includes("brochure_id")) {
      const userId = String(values[0]);
      const brochureId = String(values[1]);
      return [...spends.values()].filter((row) => row.userId === userId && row.brochureId === brochureId).map(() => ({ ok: 1 }));
    }
    if (text.includes("insert into credit_spend")) {
      const userId = String(values[0]);
      const brochureId = String(values[1]);
      const credits = Number(values[2]);
      const key = `${brochureId}:publish`;
      if (spends.has(key)) return [];
      spends.set(key, { userId, brochureId, credits });
      return [{ credits }];
    }
    if (text.includes("update credit_balance")) {
      return [];
    }
    if (text.includes("from credit_ledger") && text.includes("sum(credits)")) {
      const userId = String(values[0]);
      const granted = [...ledger.values()].filter((row) => row.userId === userId).reduce((sum, row) => sum + row.credits, 0);
      const spent = [...spends.values()].filter((row) => row.userId === userId).reduce((sum, row) => sum + row.credits, 0);
      return [{ credits: granted - spent }];
    }
    if (text.includes("from credit_balance")) {
      const credits = balances.get(String(values[0]));
      return credits === undefined ? [] : [{ credits }];
    }
    if (text.includes("from credit_spend")) {
      return [...spends.values()]
        .filter((row) => row.userId === String(values[0]))
        .map((row) => ({
          brochure_id: row.brochureId,
          credits: row.credits,
          created_at: "2026-12-18T16:00:00.000Z",
        }));
    }
    if (text.includes("from credit_ledger")) {
      return [...ledger.entries()]
        .filter(([, row]) => row.userId === String(values[0]))
        .map(([id, row]) => ({
          stripe_session_id: id,
          pack_usd: row.usd,
          credits: row.credits,
          created_at: "2026-12-18T15:00:00.000Z",
        }));
    }
    throw new Error(text);
  };
  return { sql, balances, spends };
}

describe("credit packs", () => {
  it("uses the server pack and ignores a client credit count", () => {
    expect(readPackChoice({ usd: 10, credits: 1 })?.cr).toBe(1000);
    expect(readPackChoice({ usd: 250 })?.cr).toBe(30000);
    expect(readPackChoice({ usd: 15 })).toBeNull();
    expect(readPackChoice({ usd: 10.5 })).toBeNull();
    expect(readPackChoice({ usd: "10" })).toBeNull();
    const pack = findPack(20);
    expect(pack).not.toBeNull();
    if (!pack) return;
    delete process.env.STRIPE_PRICE_10;
    const params = checkoutSessionParams(pack, "user_1", "https://www.foliostead.app");
    expect(params.metadata).toEqual({ clerkUserId: "user_1", packUsd: "20", credits: "2100" });
    expect(params.line_items[0]?.price_data).toMatchObject({
      currency: "usd",
      unit_amount: 2000,
      product_data: { name: "Foliostead 2,100 Credits" },
    });
    process.env.STRIPE_PRICE_10 = "price_10";
    const priced = checkoutLineItem(findPack(10)!);
    expect(priced).toEqual({ price: "price_10", quantity: 1 });
    expect(priced.price_data).toBeUndefined();
  });

  it("grants a paid session once and refuses a mismatch", async () => {
    expect(grantDecision(paid).ok).toBe(true);
    expect(grantDecision({ ...paid, payment_status: "unpaid" })).toEqual({ ok: false, reason: "unpaid" });
    expect(grantDecision({ ...paid, amount_total: 2000 })).toEqual({ ok: false, reason: "amount" });
    expect(grantDecision({ ...paid, metadata: { ...paid.metadata, credits: "1" } })).toEqual({
      ok: false,
      reason: "pack",
    });
    expect(grantDecision({ ...paid, client_reference_id: "user_2" })).toEqual({ ok: false, reason: "user" });
    expect(grantDecision({ ...paid, currency: "eur" })).toEqual({ ok: false, reason: "currency" });
    expect(grantDecision({ ...paid, currency: "USD" })).toEqual({ ok: false, reason: "currency" });

    const decision = grantDecision(paid);
    expect(decision.ok).toBe(true);
    if (!decision.ok) return;
    const memory = memoryCredits();
    expect(await grantCredits(memory.sql, decision)).toBe("inserted");
    expect(await grantCredits(memory.sql, decision)).toBe("duplicate");
    expect(memory.balances.get("user_1")).toBe(1000);
    const account = await readCreditAccount(memory.sql, "user_1");
    expect(account.credits).toBe(1000);
    expect(account.entries).toEqual([
      { id: "cs_test_1", when: "Dec 18, 2026", what: "$10 pack", amount: "+1,000" },
    ]);
  });

  it("subtracts publish spends from ledger grants and refuses a second charge", async () => {
    const decision = grantDecision(paid);
    expect(decision.ok).toBe(true);
    if (!decision.ok) return;
    const memory = memoryCredits();
    expect(await grantCredits(memory.sql, decision)).toBe("inserted");
    const brochureId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    expect(await spendPublishCredits(memory.sql, "user_1", brochureId)).toBe("charged");
    expect(await spendPublishCredits(memory.sql, "user_1", brochureId)).toBe("already");
    expect((await readCreditAccount(memory.sql, "user_1")).credits).toBe(0);
    expect(await spendPublishCredits(memory.sql, "user_1", "cccccccc-cccc-4ccc-8ccc-cccccccccccc")).toBe("insufficient");
    expect(emailHasUnlimitedCredits("Owner@Example.com", "owner@example.com, other@example.com")).toBe(true);
    expect(emailHasUnlimitedCredits("guest@example.com", "owner@example.com")).toBe(false);
  });

  it("pins checkout return urls to the production origin", () => {
    const previous = process.env.APP_URL;
    try {
      delete process.env.APP_URL;
      expect(appOrigin()).toBe("https://www.foliostead.app");
      process.env.APP_URL = "https://evil.example/phish";
      expect(appOrigin()).toBe("https://www.foliostead.app");
      process.env.APP_URL = "not a url";
      expect(appOrigin()).toBe("https://www.foliostead.app");
      process.env.APP_URL = "http://localhost:3000/app";
      expect(appOrigin()).toBe("http://localhost:3000");
      const pack = findPack(10);
      expect(pack).not.toBeNull();
      if (!pack) return;
      const params = checkoutSessionParams(pack, "user_1", appOrigin());
      expect(params.success_url).toBe(
        "http://localhost:3000/app/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}",
      );
      expect(params.cancel_url).toBe("http://localhost:3000/app/billing?checkout=cancel");
      process.env.APP_URL = "https://www.foliostead.app";
      const live = checkoutSessionParams(pack, "user_1", appOrigin());
      expect(live.success_url.startsWith("https://www.foliostead.app/app/billing?checkout=success")).toBe(true);
      expect(live.cancel_url).toBe("https://www.foliostead.app/app/billing?checkout=cancel");
      const editor = checkoutSessionParams(pack, "user_1", appOrigin(), "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
      expect(editor.success_url).toContain("/app/brochures/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/edit?checkout=success");
      expect(editor.metadata.brochureId).toBe("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
    } finally {
      if (previous === undefined) delete process.env.APP_URL;
      else process.env.APP_URL = previous;
    }
  });

  it("warns with the skip reason and nothing else", async () => {
    const previous = {
      STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
      STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
      DATABASE_URL: process.env.DATABASE_URL,
    };
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_unit_test";
    process.env.STRIPE_SECRET_KEY = "sk_test_unit";
    process.env.DATABASE_URL = "postgres://unit.invalid/credits";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const payload = JSON.stringify({
        id: "evt_currency",
        object: "event",
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_test_eur",
            object: "checkout.session",
            payment_status: "paid",
            currency: "eur",
            amount_total: 1000,
            client_reference_id: "user_1",
            metadata: { clerkUserId: "user_1", packUsd: "10", credits: "1000" },
          },
        },
      });
      const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_unit_test" });
      const { POST } = await import("@/app/api/stripe/webhook/route");
      const response = await POST(
        new Request("https://www.foliostead.app/api/stripe/webhook", {
          method: "POST",
          headers: { "stripe-signature": signature },
          body: payload,
        }),
      );
      expect(response.status).toBe(200);
      expect(warn).toHaveBeenCalledTimes(1);
      const message = String(warn.mock.calls[0]?.[0]);
      expect(message).toBe("stripe webhook skipped: currency");
      expect(message).not.toContain("user_1");
      expect(message).not.toContain("cs_test");
    } finally {
      warn.mockRestore();
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it("rejects a webhook body whose signature does not match", () => {
    const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed" });
    const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_unit_test" });
    expect(verifyStripeEvent(payload, header, "whsec_unit_test").type).toBe("checkout.session.completed");
    expect(() => verifyStripeEvent(payload, header, "whsec_other")).toThrow();
    expect(() => verifyStripeEvent(payload, null, "whsec_unit_test")).toThrow();
  });
});
