import { afterEach, describe, expect, it } from "vitest";
import Stripe from "stripe";
import { grantCredits, readCreditAccount } from "./credits";
import type { Sql } from "./db";
import {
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

const paid = {
  id: "cs_test_1",
  payment_status: "paid",
  amount_total: 1000,
  client_reference_id: "user_1",
  metadata: { clerkUserId: "user_1", packUsd: "10", credits: "1000" },
};

function memoryCredits() {
  const ledger = new Map<string, { userId: string; usd: number; credits: number }>();
  const balances = new Map<string, number>();
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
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
    if (text.includes("from credit_balance")) {
      const credits = balances.get(String(values[0]));
      return credits === undefined ? [] : [{ credits }];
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
  return { sql, balances };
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

  it("rejects a webhook body whose signature does not match", () => {
    const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed" });
    const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_unit_test" });
    expect(verifyStripeEvent(payload, header, "whsec_unit_test").type).toBe("checkout.session.completed");
    expect(() => verifyStripeEvent(payload, header, "whsec_other")).toThrow();
    expect(() => verifyStripeEvent(payload, null, "whsec_unit_test")).toThrow();
  });
});
