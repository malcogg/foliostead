import { brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";
import { mintFlipbook } from "@/lib/flip-mint";
import { isCustomerFlipKind, isSampleFlipKind } from "@/lib/flip-link";
import { clientIp, hashIp } from "@/lib/guard";
import { clerkConfigured } from "@/lib/payments";

function mintJson(body: unknown, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return mintJson({ error: "bad request" }, 400);
  }

  const kind =
    body && typeof body === "object" && "kind" in body ? (body as { kind: unknown }).kind : null;
  const brochureId =
    body && typeof body === "object" && "brochureId" in body
      ? (body as { brochureId: unknown }).brochureId
      : null;
  const customer = Boolean(brochureId) || isCustomerFlipKind(kind);

  let userId: string | null = null;
  if (customer) {
    const gate = await brochureUser();
    if (gate instanceof Response) return gate;
    userId = gate.userId;
  } else if (!isSampleFlipKind(kind) && kind != null) {
    return mintJson({ error: "unknown brochure" }, 400);
  }

  try {
    const result = await mintFlipbook({
      body,
      clerkOn: clerkConfigured(),
      userId,
      sql: getSql(),
      ipHash: hashIp(clientIp(request)),
    });
    if (!result.ok) return mintJson({ error: result.error }, result.status);
    return mintJson({ slug: result.slug, path: result.path }, 200);
  } catch {
    return mintJson({ error: "link service unavailable" }, 500);
  }
}
