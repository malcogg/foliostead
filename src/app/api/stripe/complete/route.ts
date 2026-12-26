import { auth } from "@clerk/nextjs/server";
import { paymentsConfigured, stripeClient } from "@/lib/payments";
import { completeOwnedCheckout } from "@/lib/stripe-complete";
import { getSql } from "@/lib/db";

function json(body: unknown, status: number) {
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
  const sessionId =
    body && typeof body === "object" && typeof (body as { sessionId?: unknown }).sessionId === "string"
      ? (body as { sessionId: string }).sessionId.trim()
      : "";
  if (!sessionId.startsWith("cs_")) return json({ ok: false, error: "bad_request" }, 400);
  const stripe = stripeClient();
  const sql = getSql();
  if (!stripe || !sql) return json({ ok: false, error: "not_connected" }, 503);
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const metadataUser = session.metadata?.clerkUserId?.trim() ?? "";
    const brochureId = session.metadata?.brochureId?.trim() ?? "";
    if (!metadataUser || metadataUser !== userId || session.client_reference_id !== userId) {
      return json({ ok: false, error: "forbidden" }, 403);
    }
    const result = await completeOwnedCheckout(
      sql,
      {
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
      },
      userId,
    );
    if (!result.ok) return json({ ok: false, error: result.error }, result.status);
    if (brochureId && result.published && !result.published.ok) {
      return json(
        {
          ok: false,
          error: result.published.error,
          errors: result.published.errors ?? [],
          granted: result.granted,
        },
        result.published.status,
      );
    }
    return json(
      {
        ok: true,
        granted: result.granted,
        published: result.published?.ok
          ? { slug: result.published.slug, path: result.published.path, url: result.published.url, draft: result.published.draft }
          : null,
      },
      200,
    );
  } catch {
    return json({ ok: false, error: "not_connected" }, 500);
  }
}
