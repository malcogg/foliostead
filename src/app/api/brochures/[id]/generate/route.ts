import { generateOwnedPages } from "@/lib/brochure-generate";
import { isDraftId } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";
import { folioCallerUnlimited } from "@/lib/folio-caller";
import { claimFolioSlot } from "@/lib/folio-rate-limit";
import { sanitizePromptForFolio } from "@/lib/sanitize-pasted-source";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  let prompt = "";
  try {
    const body = (await request.json()) as { prompt?: unknown };
    if (typeof body.prompt === "string") prompt = sanitizePromptForFolio(body.prompt, 4000);
  } catch {
    prompt = "";
  }
  try {
    const unlimited = await folioCallerUnlimited();
    const slot = await claimFolioSlot(sql, { userId: gate.userId, brochureId: id, kind: "generate", unlimited });
    if (!slot.ok) return brochureJson({ ok: false, error: slot.error, message: slot.message }, 429);
    const result = await generateOwnedPages(sql, id, gate.userId, prompt);
    if (!result.ok) {
      return brochureJson({ ok: false, error: result.error, errors: result.errors ?? [] }, result.status);
    }
    return brochureJson({ ok: true, draft: result.draft }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_found" }, 404);
  }
}
