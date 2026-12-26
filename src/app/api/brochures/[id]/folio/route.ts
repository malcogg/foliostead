import { isDraftId, patchOwnedDraft, readOwnedDraft } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";
import { resolveEditorPages } from "@/lib/editor-pages";
import { folioCallerUnlimited } from "@/lib/folio-caller";
import { editFolioBrochure } from "@/lib/folio-edit";
import { sanitizePromptForFolio } from "@/lib/sanitize-pasted-source";
import {
  bumpFolioEditCount,
  claimFolioSlot,
  editCapFor,
  readFolioEditCount,
} from "@/lib/folio-rate-limit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);

  let prompt = "";
  let pageIndex = 0;
  try {
    const body = (await request.json()) as { prompt?: unknown; pageIndex?: unknown };
    if (typeof body.prompt === "string") prompt = sanitizePromptForFolio(body.prompt, 2000);
    if (typeof body.pageIndex === "number" && Number.isFinite(body.pageIndex)) pageIndex = Math.max(0, Math.trunc(body.pageIndex));
  } catch {
    return brochureJson({ ok: false, error: "bad_request" }, 400);
  }
  if (!prompt) return brochureJson({ ok: false, error: "bad_request", message: "Write a Folio request first." }, 400);

  try {
    const draft = await readOwnedDraft(sql, id, gate.userId);
    if (!draft) return brochureJson({ ok: false, error: "not_found" }, 404);
    const unlimited = await folioCallerUnlimited();
    const edits = await readFolioEditCount(sql, id, gate.userId);
    if (edits.count >= editCapFor(edits.status, unlimited)) {
      return brochureJson(
        {
          ok: false,
          error: "edit_cap",
          message:
            edits.status === "live"
              ? "This published brochure has used its 50 Folio edits."
              : "This draft has used its 5 free Folio edits. Publish to keep editing with Folio.",
        },
        429,
      );
    }
    const slot = await claimFolioSlot(sql, { userId: gate.userId, brochureId: id, kind: "ask", unlimited });
    if (!slot.ok) return brochureJson({ ok: false, error: slot.error, message: slot.message }, 429);

    const pages = resolveEditorPages(draft);
    const result = await editFolioBrochure({ prompt, draft, pages, pageIndex });
    const saved = await patchOwnedDraft(sql, id, gate.userId, {
      ...result.patch,
      pages: result.pages ?? pages,
    });
    if (!saved) return brochureJson({ ok: false, error: "not_found" }, 404);
    await bumpFolioEditCount(sql, id, gate.userId);
    return brochureJson({ ok: true, summary: result.summary, draft: saved }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_saved" }, 500);
  }
}
