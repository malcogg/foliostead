import type Stripe from "stripe";
import { clerkClient } from "@clerk/nextjs/server";
import { publishOwnedBrochure } from "@/lib/brochure-publish";
import { isDraftId, readOwnedDraft } from "@/lib/brochure-draft";
import { grantCredits } from "@/lib/credits";
import { getSql } from "@/lib/db";
import { grantDecision, verifyStripeEvent } from "@/lib/payments";
import { emailHasUnlimitedCredits } from "@/lib/unlimited-credits";

function json(body: { ok: boolean; error?: string }, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

async function ownerEmail(userId: string) {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    return user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
  } catch {
    return null;
  }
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
    metadata: {
      clerkUserId: session.metadata?.clerkUserId,
      packUsd: session.metadata?.packUsd,
      credits: session.metadata?.credits,
      brochureId: session.metadata?.brochureId,
    },
  });
  if (!decision.ok) {
    console.warn(`stripe webhook skipped: ${decision.reason}`);
    return json({ ok: true });
  }
  const sql = getSql();
  if (!sql) return json({ ok: false, error: "not_connected" }, 503);
  try {
    await grantCredits(sql, decision);
    const brochureId = session.metadata?.brochureId?.trim() ?? "";
    if (brochureId && isDraftId(brochureId)) {
      const owned = await readOwnedDraft(sql, brochureId, decision.clerkUserId);
      if (owned) {
        const email = await ownerEmail(decision.clerkUserId);
        await publishOwnedBrochure(sql, brochureId, decision.clerkUserId, {
          unlimited: emailHasUnlimitedCredits(email),
        });
      }
    }
  } catch {
    return json({ ok: false, error: "not_connected" }, 500);
  }
  return json({ ok: true });
}
