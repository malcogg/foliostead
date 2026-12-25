import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { readAccountProfile } from "./account";
import { brandFromProfileOrEmpty } from "./brochure-brand";
import {
  emptyBrand,
  isDraftId,
  keylessDraft,
  LOCAL_DRAFT_ID,
  readOwnedDraft,
  type BrochureDraft,
  type DraftBrand,
} from "./brochure-draft";
import { brandIsEmpty } from "./brochure-facts";
import { getSql } from "./db";
import { resolveEditorPages, sampleEditorDraft } from "./editor-pages";
import { finishedBook, finishedBookPages } from "./finished-book";
import { clerkConfigured } from "./payments";

/** Flagship portrait page, matching A1A, Lake Shore, and Hastings. */
export const PAGE_WIDTH = 816;
export const PAGE_HEIGHT = 1056;
export const SPREAD_WIDTH = PAGE_WIDTH * 2;
export const PAGE_MIN_PHOTO = 120;

export function fitPageScale(boxWidth: number, boxHeight: number) {
  if (boxWidth <= 0 || boxHeight <= 0) return 0;
  return Math.min(boxWidth / PAGE_WIDTH, boxHeight / PAGE_HEIGHT);
}

export type IntakeSession = {
  persist: boolean;
  draft: BrochureDraft;
  brand: DraftBrand;
};

/** Keyless CI uses the local sample draft. Signed-in loads require the owner. */
export async function loadIntakeDraft(draftId: string): Promise<IntakeSession> {
  if (!clerkConfigured()) {
    if (draftId !== LOCAL_DRAFT_ID) notFound();
    return { persist: false, draft: keylessDraft(), brand: emptyBrand };
  }
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  if (!isDraftId(draftId)) notFound();
  const sql = getSql();
  if (!sql) notFound();
  let draft: BrochureDraft | null = null;
  let brand = emptyBrand;
  try {
    draft = await readOwnedDraft(sql, draftId, userId);
    const profile = await readAccountProfile(sql, userId);
    brand = brandFromProfileOrEmpty(profile);
  } catch {
    draft = null;
  }
  if (!draft) notFound();
  const filledBrand = brandIsEmpty(draft.brand) ? { ...brand, colors: brand.colors } : draft.brand;
  return { persist: true, draft: { ...draft, brand: filledBrand }, brand };
}

/** Keyless CI opens the Lake Shore sample editor. Signed-in loads require a UUID the caller owns. */
export async function loadEditorDraft(draftId: string): Promise<IntakeSession> {
  if (!clerkConfigured()) {
    if (draftId !== LOCAL_DRAFT_ID) notFound();
    const draft = sampleEditorDraft();
    return { persist: false, draft, brand: draft.brand };
  }
  const session = await loadIntakeDraft(draftId);
  const book = finishedBook(session.draft.id);
  const pages = book ? finishedBookPages(book) : resolveEditorPages(session.draft);
  return { ...session, draft: { ...session.draft, pages } };
}
