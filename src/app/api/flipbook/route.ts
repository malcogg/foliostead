import { isFlipKind, mintFlipLink } from "@/lib/flip-link";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const kind =
    body && typeof body === "object" && "kind" in body
      ? (body as { kind: unknown }).kind
      : null;
  if (!isFlipKind(kind)) {
    return Response.json({ error: "unknown brochure" }, { status: 400 });
  }
  try {
    const slug = mintFlipLink(kind);
    return Response.json(
      { slug, path: `/b/${slug}` },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "link service unavailable" }, { status: 500 });
  }
}
