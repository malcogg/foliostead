import { fillEmptyBrandFromProfile } from "./brochure-brand";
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
import { pagesFromDraft } from "./editor-pages";
import { preflightBrochure, type PreflightError } from "./brochure-preflight";
import { PUBLISH_CREDITS, readAvailableCredits, spendPublishCredits } from "./credits";
import type { Sql } from "./db";
import { isFlipKind, mintDraftFlipLink, mintFlipLink } from "./flip-link";
import { sharePageUrl } from "./brochure-og";
import { fillEmptyProfileFromBrochure } from "./profile-from-brochure";

export type PublishOk = {
  ok: true;
  slug: string;
  path: string;
  url: string;
  draft: BrochureDraft;
};
export type PublishFail = {
  ok: false;
  status: number;
  error: string;
  errors?: PreflightError[];
  needed?: number;
  balance?: number;
};
export type PublishResult = PublishOk | PublishFail;

function fail(status: number, error: string, errors?: PreflightError[]): PublishFail {
  return errors ? { ok: false, status, error, errors } : { ok: false, status, error };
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

export type PublishOptions = {
  unlimited?: boolean;
};

/** Owner publish: debit 1,000 credits once, reuse the permanent slug, then set the book live. */
export async function publishOwnedBrochure(
  sql: Sql,
  brochureId: string,
  userId: string,
  options: PublishOptions = {},
): Promise<PublishResult> {
  if (!isDraftId(brochureId)) return fail(404, "not_found");
  let current = await readOwnedDraft(sql, brochureId, userId);
  if (!current) return fail(404, "not_found");
  current = await fillEmptyBrandFromProfile(sql, current, userId);
  const selfServe = isDraftKind(current.kind);
  if (selfServe) {
    const preview = current.pages.length ? current.pages : pagesFromDraft(current);
    const check = preflightBrochure(current, preview);
    if (!check.ok) return fail(400, "preflight", check.errors);
  }
  const pages = current.pages.length ? current.pages : pagesFromDraft(current);
  if (!pages.some((page) => !page.hidden)) {
    return fail(400, "empty_book");
  }
  if (!current.pages.length) {
    const saved = await patchOwnedDraft(sql, brochureId, userId, { pages, brand: current.brand });
    if (!saved) return fail(404, "not_found");
    current = saved;
  }
  const alreadyLive = current.status === "live";
  if (!alreadyLive && !options.unlimited) {
    const spent = await spendPublishCredits(sql, userId, brochureId);
    if (spent === "insufficient") {
      const balance = await readAvailableCredits(sql, userId);
      return { ok: false, status: 402, error: "credits", needed: PUBLISH_CREDITS, balance };
    }
  }
  let slug: string | null;
  try {
    slug = await storeOwnedSlug(sql, current, userId);
  } catch {
    return fail(500, "link service unavailable");
  }
  if (!slug) return fail(500, "link service unavailable");
  const draft = alreadyLive ? current : await markOwnedDraftLive(sql, brochureId, userId);
  if (!draft) return fail(404, "not_found");
  try {
    await fillEmptyProfileFromBrochure(sql, { ...draft, status: "live" }, userId);
  } catch {
    // The book is live even if the profile bonus cannot write.
  }
  return {
    ok: true,
    slug,
    path: `/b/${slug}`,
    url: sharePageUrl(slug),
    draft: { ...draft, status: "live" },
  };
}
