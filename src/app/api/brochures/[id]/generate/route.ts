import { generateOwnedPages } from "@/lib/brochure-generate";
import { isDraftId } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  try {
    const result = await generateOwnedPages(sql, id, gate.userId);
    if (!result.ok) {
      return brochureJson({ ok: false, error: result.error, errors: result.errors ?? [] }, result.status);
    }
    return brochureJson({ ok: true, draft: result.draft }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_found" }, 404);
  }
}
