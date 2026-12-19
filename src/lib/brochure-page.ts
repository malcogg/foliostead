import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { readAccountProfile } from "./account";
import {
  emptyBrand,
  keylessDraft,
  LOCAL_DRAFT_ID,
  readOwnedDraft,
  type BrochureDraft,
  type DraftBrand,
} from "./brochure-draft";
import { getSql } from "./db";
import { clerkConfigured } from "./payments";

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
  const sql = getSql();
  if (!sql) notFound();
  let draft: BrochureDraft | null = null;
  let brand = emptyBrand;
  try {
    draft = await readOwnedDraft(sql, draftId, userId);
    const profile = await readAccountProfile(sql, userId);
    if (profile) {
      brand = {
        companyName: profile.companyName,
        contactName: profile.contactName,
        contactPhone: profile.contactPhone,
        contactEmail: profile.contactEmail,
        colors: profile.colors,
      };
    }
  } catch {
    draft = null;
  }
  if (!draft) notFound();
  const filledBrand =
    draft.brand.companyName || draft.brand.contactName ? draft.brand : { ...brand, colors: brand.colors };
  return { persist: true, draft: { ...draft, brand: filledBrand }, brand };
}
