import { readAccountProfile, type AccountProfile } from "./account";
import {
  emptyBrand,
  patchOwnedDraft,
  type BrochureDraft,
  type DraftBrand,
} from "./brochure-draft";
import { brandIsEmpty } from "./brochure-facts";
import type { Sql } from "./db";
import { allowedPhotoSrc } from "./editor-pages";

export function brandFromProfile(profile: AccountProfile): DraftBrand {
  return {
    companyName: profile.companyName,
    contactName: profile.contactName,
    contactPhone: profile.contactPhone,
    contactEmail: profile.contactEmail,
    logoSrc: profile.logoSrc && allowedPhotoSrc(profile.logoSrc) ? profile.logoSrc : "",
    headshotSrc: profile.headshotSrc && allowedPhotoSrc(profile.headshotSrc) ? profile.headshotSrc : "",
    colors: profile.colors,
  };
}

export function brandFromProfileOrEmpty(profile: AccountProfile | null): DraftBrand {
  return profile ? brandFromProfile(profile) : { ...emptyBrand, colors: { ...emptyBrand.colors } };
}

/** Fill an empty draft brand from the owner's saved profile and persist it. */
export async function fillEmptyBrandFromProfile(sql: Sql, draft: BrochureDraft, clerkUserId: string) {
  if (!brandIsEmpty(draft.brand)) return draft;
  const profile = await readAccountProfile(sql, clerkUserId);
  if (!profile) return draft;
  const brand = brandFromProfile(profile);
  if (brandIsEmpty(brand)) return draft;
  const saved = await patchOwnedDraft(sql, draft.id, clerkUserId, { brand });
  return saved ?? { ...draft, brand };
}
