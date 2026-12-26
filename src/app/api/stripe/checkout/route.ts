import { auth } from "@clerk/nextjs/server";
import { isDraftId, readOwnedDraft } from "@/lib/brochure-draft";
import { getSql } from "@/lib/db";
import {
  appOrigin,
  checkoutSessionParams,
  paymentsConfigured,
  readCheckoutBrochureId,
  readPackChoice,
  stripeClient,
} from "@/lib/payments";

function json(body: { ok: false; error: string } | { ok: true; url: string }, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  if (!paymentsConfigured()) return json({ ok: false, error: "not_connected" }, 503);
  const { userId } = await auth();
  if (!userId) return json({ ok: false, error: "unauthorized" }, 401);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const pack = readPackChoice(body);
  if (!pack) return json({ ok: false, error: "bad_request" }, 400);
  const brochureId = readCheckoutBrochureId(body);
  if (body && typeof body === "object" && "brochureId" in body && !brochureId) {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (brochureId) {
    if (!isDraftId(brochureId)) return json({ ok: false, error: "not_found" }, 404);
    const sql = getSql();
    if (!sql) return json({ ok: false, error: "not_connected" }, 503);
    const owned = await readOwnedDraft(sql, brochureId, userId);
    if (!owned) return json({ ok: false, error: "not_found" }, 404);
  }
  const stripe = stripeClient();
  if (!stripe) return json({ ok: false, error: "not_connected" }, 503);
  const session = await stripe.checkout.sessions.create(checkoutSessionParams(pack, userId, appOrigin(), brochureId));
  if (!session.url) return json({ ok: false, error: "not_connected" }, 503);
  return json({ ok: true, url: session.url }, 200);
}
