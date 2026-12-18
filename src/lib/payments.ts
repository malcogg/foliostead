import Stripe from "stripe";
import { PACKS } from "./pricing";

export type Pack = (typeof PACKS)[number];

export type PaidSession = {
  id?: string | null;
  payment_status?: string | null;
  currency?: string | null;
  amount_total?: number | null;
  client_reference_id?: string | null;
  metadata?: { clerkUserId?: string; packUsd?: string; credits?: string } | null;
};

export type Grant =
  | { ok: true; clerkUserId: string; sessionId: string; pack: Pack }
  | { ok: false; reason: "unpaid" | "currency" | "amount" | "pack" | "user" | "session" };

const PRODUCTION_ORIGIN = "https://www.foliostead.app";

/** Both Clerk keys. Missing either one leaves the sample shell in place. */
export function clerkConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

/** Clerk, Stripe, and Neon. Price ids are optional. */
export function paymentsConfigured(): boolean {
  return Boolean(
    clerkConfigured() && process.env.DATABASE_URL && process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET,
  );
}

export function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

/** A pack is one of the five rows. A client credit count is ignored. */
export function findPack(usd: number): Pack | null {
  if (!Number.isInteger(usd)) return null;
  return PACKS.find((pack) => pack.usd === usd) ?? null;
}

export function readPackChoice(body: unknown): Pack | null {
  if (!body || typeof body !== "object") return null;
  const usd = (body as { usd?: unknown }).usd;
  if (typeof usd !== "number") return null;
  return findPack(usd);
}

export function checkoutLineItem(pack: Pack): Stripe.Checkout.SessionCreateParams.LineItem {
  const price = process.env[`STRIPE_PRICE_${pack.usd}`]?.trim();
  if (price) return { price, quantity: 1 };
  return {
    quantity: 1,
    price_data: {
      currency: "usd",
      unit_amount: pack.usd * 100,
      product_data: { name: `Foliostead ${pack.cr.toLocaleString("en-US")} Credits` },
    },
  };
}

export function checkoutSessionParams(pack: Pack, clerkUserId: string, origin: string) {
  return {
    mode: "payment" as const,
    line_items: [checkoutLineItem(pack)],
    success_url: `${origin}/app/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/app/billing?checkout=cancel`,
    client_reference_id: clerkUserId,
    metadata: {
      clerkUserId,
      packUsd: String(pack.usd),
      credits: String(pack.cr),
    },
  };
}

/** Checkout return URLs. APP_URL is used only for this site or localhost. Request headers are ignored. */
export function appOrigin(): string {
  const raw = process.env.APP_URL?.trim();
  if (!raw) return PRODUCTION_ORIGIN;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return PRODUCTION_ORIGIN;
  }
  if (url.origin === PRODUCTION_ORIGIN) return PRODUCTION_ORIGIN;
  if (url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) return url.origin;
  return PRODUCTION_ORIGIN;
}

/** Signature is checked by the caller. This decides whether the paid session may add credits. */
export function grantDecision(session: PaidSession): Grant {
  if (session.payment_status !== "paid") return { ok: false, reason: "unpaid" };
  if (session.currency !== "usd") return { ok: false, reason: "currency" };
  const clerkUserId = session.metadata?.clerkUserId?.trim() ?? "";
  const sessionId = session.id?.trim() ?? "";
  if (!sessionId) return { ok: false, reason: "session" };
  if (!clerkUserId || clerkUserId !== session.client_reference_id) return { ok: false, reason: "user" };
  const packUsd = session.metadata?.packUsd ?? "";
  const credits = session.metadata?.credits ?? "";
  if (!/^\d+$/.test(packUsd) || !/^\d+$/.test(credits)) return { ok: false, reason: "pack" };
  const pack = findPack(Number(packUsd));
  if (!pack || String(pack.cr) !== credits) return { ok: false, reason: "pack" };
  if (session.amount_total !== pack.usd * 100) return { ok: false, reason: "amount" };
  return { ok: true, clerkUserId, sessionId, pack };
}

export function verifyStripeEvent(payload: string, signature: string | null, secret: string) {
  if (!signature) throw new Error("missing signature");
  const stripe = stripeClient() ?? new Stripe("sk_test_unit");
  return stripe.webhooks.constructEvent(payload, signature, secret);
}
