import {
  claimOwnedFlipSlug,
  isDraftId,
  isDraftKind,
  markOwnedDraftLive,
  patchOwnedDraft,
  readOwnedDraft,
  readOwnedFlipSlug,
  type BrochureDraft,
} from "./brochure-draft";
import type { Sql } from "./db";
import { resolveEditorPages } from "./editor-pages";
import { isFlipKind, mintDraftFlipLink, mintFlipLink } from "./flip-link";
import { sharePageUrl } from "./brochure-og";

export type PublishOk = {
  ok: true;
  slug: string;
  path: string;
  url: string;
  draft: BrochureDraft;
};
export type PublishFail = { ok: false; status: number; error: string };
export type PublishResult = PublishOk | PublishFail;

function fail(status: number, error: string): PublishFail {
  return { ok: false, status, error };
}

function mintOwnedSlug(kind: string) {
  if (isDraftKind(kind)) return mintDraftFlipLink();
  if (isFlipKind(kind)) return mintFlipLink(kind);
  throw new Error("unknown brochure");
}

async function storeOwnedSlug(sql: Sql, draft: BrochureDraft, userId: string) {
  const existing = await readOwnedFlipSlug(sql, draft.id, userId);
  if (existing) return existing;
  const slug = mintOwnedSlug(draft.kind);
  const claimed = await claimOwnedFlipSlug(sql, draft.id, userId, slug);
  if (claimed) return claimed;
  return readOwnedFlipSlug(sql, draft.id, userId);
}

/** Owner publish: reuse the permanent slug, then set the book live. */
export async function publishOwnedBrochure(
  sql: Sql,
  brochureId: string,
  userId: string,
): Promise<PublishResult> {
  if (!isDraftId(brochureId)) return fail(404, "not_found");
  let current = await readOwnedDraft(sql, brochureId, userId);
  if (!current) return fail(404, "not_found");
  const pages = resolveEditorPages(current);
  if (!pages.some((page) => !page.hidden)) {
    return fail(400, "empty_book");
  }
  if (!current.pages.length) {
    const saved = await patchOwnedDraft(sql, brochureId, userId, { pages });
    if (!saved) return fail(404, "not_found");
    current = saved;
  }
  let slug: string | null;
  try {
    slug = await storeOwnedSlug(sql, current, userId);
  } catch {
    return fail(500, "link service unavailable");
  }
  if (!slug) return fail(500, "link service unavailable");
  const draft = await markOwnedDraftLive(sql, brochureId, userId);
  if (!draft) return fail(404, "not_found");
  return {
    ok: true,
    slug,
    path: `/b/${slug}`,
    url: sharePageUrl(slug),
    draft: { ...draft, status: "live" },
  };
}
