import type Stripe from "stripe";
import { grantCredits } from "@/lib/credits";
import { getSql } from "@/lib/db";
import { grantDecision, verifyStripeEvent } from "@/lib/payments";

function json(body: { ok: boolean; error?: string }, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY || !process.env.DATABASE_URL) {
    return json({ ok: false, error: "not_connected" }, 503);
  }
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = verifyStripeEvent(payload, request.headers.get("stripe-signature"), secret);
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (event.type !== "checkout.session.completed") return json({ ok: true });
  const session = event.data.object;
  const decision = grantDecision({
    id: session.id,
    payment_status: session.payment_status,
    currency: session.currency,
    amount_total: session.amount_total,
    client_reference_id: session.client_reference_id,
    metadata: session.metadata,
  });
  if (!decision.ok) {
    console.warn(`stripe webhook skipped: ${decision.reason}`);
    return json({ ok: true });
  }
  const sql = getSql();
  if (!sql) return json({ ok: false, error: "not_connected" }, 503);
  try {
    await grantCredits(sql, decision);
  } catch {
    return json({ ok: false, error: "not_connected" }, 500);
  }
  return json({ ok: true });
}
