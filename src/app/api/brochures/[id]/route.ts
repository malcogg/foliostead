import { deleteOwnedBrochure } from "@/lib/brochure-delete";
import { isDraftId, patchOwnedDraft, readDraftPatch, readOwnedDraft } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  try {
    const draft = await readOwnedDraft(sql, id, gate.userId);
    if (!draft) return brochureJson({ ok: false, error: "not_found" }, 404);
    return brochureJson({ ok: true, draft }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_found" }, 404);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return brochureJson({ ok: false, error: "bad_request" }, 400);
  }
  const patch = readDraftPatch(body);
  if (!patch) return brochureJson({ ok: false, error: "bad_request" }, 400);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  try {
    if (patch.status === "live") {
      const current = await readOwnedDraft(sql, id, gate.userId);
      if (!current) return brochureJson({ ok: false, error: "not_found" }, 404);
      if (current.status !== "live") return brochureJson({ ok: false, error: "publish_required" }, 400);
    }
    const draft = await patchOwnedDraft(sql, id, gate.userId, patch);
    if (!draft) return brochureJson({ ok: false, error: "not_found" }, 404);
    return brochureJson({ ok: true, draft }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_found" }, 404);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  try {
    const deleted = await deleteOwnedBrochure(sql, id, gate.userId);
    if (!deleted) return brochureJson({ ok: false, error: "not_found" }, 404);
    return brochureJson({ ok: true }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_found" }, 404);
  }
}
