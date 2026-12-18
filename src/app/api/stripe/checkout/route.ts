import { auth } from "@clerk/nextjs/server";
import { checkoutSessionParams, paymentsConfigured, readPackChoice, requestOrigin, stripeClient } from "@/lib/payments";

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
  const stripe = stripeClient();
  if (!stripe) return json({ ok: false, error: "not_connected" }, 503);
  const session = await stripe.checkout.sessions.create(checkoutSessionParams(pack, userId, requestOrigin(request)));
  if (!session.url) return json({ ok: false, error: "not_connected" }, 503);
  return json({ ok: true, url: session.url }, 200);
}
