import { readAccountProfile, saveBrand, saveBrandMedia } from "./account";
import type { BrochureDraft } from "./brochure-draft";
import { allowedPhotoSrc } from "./editor-pages";
import type { Sql } from "./db";
import { saveAgentPage, saveCompanyPage, readOwnerPublicPages } from "./public-pages";

function filled(value: string | undefined) {
  return Boolean(value?.trim());
}

/** After the first publish, copy empty Agent/Company profile fields from the book. */
export async function fillEmptyProfileFromBrochure(sql: Sql, draft: BrochureDraft, clerkUserId: string) {
  const profile = await readAccountProfile(sql, clerkUserId);
  const brand = draft.brand;
  const companyName = filled(profile?.companyName) ? profile!.companyName : brand.companyName;
  const contactName = filled(profile?.contactName) ? profile!.contactName : brand.contactName;
  const contactEmail = filled(profile?.contactEmail) ? profile!.contactEmail : brand.contactEmail;
  const contactPhone = filled(profile?.contactPhone) ? profile!.contactPhone : brand.contactPhone;
  if (companyName || contactName || contactEmail || contactPhone) {
    await saveBrand(sql, clerkUserId, {
      companyName,
      contactName,
      contactEmail,
      contactPhone,
      colors: profile?.colors ?? brand.colors,
      lockBrand: profile?.lockBrand ?? true,
      agentsEditContact: profile?.agentsEditContact ?? true,
    });
  }
  if (!filled(profile?.logoSrc) && brand.logoSrc && allowedPhotoSrc(brand.logoSrc)) {
    await saveBrandMedia(sql, clerkUserId, "logo", brand.logoSrc);
  }
  if (!filled(profile?.headshotSrc) && brand.headshotSrc && allowedPhotoSrc(brand.headshotSrc)) {
    await saveBrandMedia(sql, clerkUserId, "headshot", brand.headshotSrc);
  }
  try {
    const pages = await readOwnerPublicPages(sql, clerkUserId);
    if (!pages.companyPage.tagline && (companyName || draft.streetAddress)) {
      await saveCompanyPage(sql, clerkUserId, {
        ...pages.companyPage,
        tagline: companyName || pages.companyPage.tagline,
      });
    }
    if (!pages.agentPage.headline && (contactName || companyName)) {
      await saveAgentPage(sql, clerkUserId, {
        ...pages.agentPage,
        headline: contactName || companyName,
        title: pages.agentPage.title,
      });
    }
  } catch {
    // Public page columns may be absent on an older database. Profile fields still save.
  }
}
