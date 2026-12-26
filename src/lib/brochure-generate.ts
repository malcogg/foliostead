import { fillEmptyBrandFromProfile } from "./brochure-brand";
import { isDraftId, patchOwnedDraft, readOwnedDraft, type BrochureDraft } from "./brochure-draft";
import { preflightBrochure, type PreflightError } from "./brochure-preflight";
import type { Sql } from "./db";
import { pagesFromDraft } from "./editor-pages";
import { generateFolioBook } from "./folio-generate";

export type GenerateOk = { ok: true; draft: BrochureDraft };
export type GenerateFail = { ok: false; status: number; error: string; errors?: PreflightError[] };
export type GenerateResult = GenerateOk | GenerateFail;

function fail(status: number, error: string, errors?: PreflightError[]): GenerateFail {
  return errors ? { ok: false, status, error, errors } : { ok: false, status, error };
}

async function loadPreparedDraft(sql: Sql, brochureId: string, userId: string) {
  if (!isDraftId(brochureId)) return null;
  const current = await readOwnedDraft(sql, brochureId, userId);
  if (!current) return null;
  return fillEmptyBrandFromProfile(sql, current, userId);
}

async function writePages(sql: Sql, draft: BrochureDraft, userId: string, pages: BrochureDraft["pages"]): Promise<GenerateResult> {
  const check = preflightBrochure({ ...draft, pages }, pages);
  if (!check.ok) return fail(400, "preflight", check.errors);
  const saved = await patchOwnedDraft(sql, draft.id, userId, {
    pages,
    brand: draft.brand,
    facts: draft.facts,
    streetAddress: draft.streetAddress,
    city: draft.city,
    price: draft.price,
  });
  if (!saved) return fail(404, "not_found");
  return { ok: true, draft: saved };
}

async function writeGeneratedPages(sql: Sql, draft: BrochureDraft, userId: string, prompt: string): Promise<GenerateResult> {
  const built = await generateFolioBook(draft, prompt || draft.facts.description);
  const grokCheck = preflightBrochure({ ...built.draft, pages: built.pages }, built.pages);
  if (built.source === "grok" && grokCheck.ok) {
    return writePages(sql, built.draft, userId, built.pages);
  }
  const fallback = pagesFromDraft(built.draft);
  return writePages(sql, built.draft, userId, fallback);
}

/** Generate pages for a draft that does not yet have a stored book. */
export async function generateOwnedPages(
  sql: Sql,
  brochureId: string,
  userId: string,
  prompt = "",
): Promise<GenerateResult> {
  const draft = await loadPreparedDraft(sql, brochureId, userId);
  if (!draft) return fail(404, "not_found");
  if (draft.pages.length) return { ok: true, draft };
  const check = preflightBrochure(draft, pagesFromDraft(draft));
  if (!check.ok) return fail(400, "preflight", check.errors);
  return writeGeneratedPages(sql, draft, userId, prompt);
}

/** Replace stored pages with a clean book built from the listing. */
export async function rebuildOwnedPages(sql: Sql, brochureId: string, userId: string): Promise<GenerateResult> {
  const draft = await loadPreparedDraft(sql, brochureId, userId);
  if (!draft) return fail(404, "not_found");
  const check = preflightBrochure(draft, pagesFromDraft(draft));
  if (!check.ok) return fail(400, "preflight", check.errors);
  return writeGeneratedPages(sql, draft, userId, draft.facts.description);
}
