import type { BrochureDraft } from "./brochure-draft";
import {
  absurdPricePerSqft,
  cleanCity,
  descriptionStreetNumbers,
  identityName,
  isPlaceholderAddress,
  isRawFilename,
  streetNumber,
} from "./brochure-facts";
import { allowedPhotoSrc, isPlanChapter, resolveEditorPages, type EditorPage } from "./editor-pages";

export type PreflightError = { code: string; message: string };
export type PreflightResult = { ok: true } | { ok: false; errors: PreflightError[] };

function coverPhoto(draft: BrochureDraft) {
  return draft.photos.find(
    (photo) => photo.cover && photo.src && allowedPhotoSrc(photo.src) && !isPlanChapter(photo.chapter),
  ) ?? draft.photos.find((photo) => photo.src && allowedPhotoSrc(photo.src) && !isPlanChapter(photo.chapter));
}

function layoutNeedsPhoto(layout: EditorPage["layout"]) {
  return (
    layout === "cover" ||
    layout === "hero" ||
    layout === "bleed" ||
    layout === "editorial" ||
    layout === "gallery" ||
    layout === "split" ||
    layout === "plan" ||
    layout === "spread" ||
    layout === "residence" ||
    layout === "features" ||
    layout === "essay" ||
    layout === "duo" ||
    layout === "trio" ||
    layout === "vellum"
  );
}

function pageErrors(pages: EditorPage[]): PreflightError[] {
  const errors: PreflightError[] = [];
  for (const page of pages.filter((item) => !item.hidden)) {
    if (isRawFilename(page.heading.text) || isRawFilename(page.kicker.text)) {
      errors.push({
        code: "filename_heading",
        message: "A page heading is a photo filename. Rebuild pages from the listing, or rename that heading.",
      });
      break;
    }
    for (const photo of page.photos) {
      if (photo.caption.text && isRawFilename(photo.caption.text)) {
        errors.push({
          code: "filename_heading",
          message: "A photo caption is a filename. Use the chapter name instead of the upload filename.",
        });
        break;
      }
    }
    if (layoutNeedsPhoto(page.layout) && page.photos.some((photo) => !photo.src || !allowedPhotoSrc(photo.src))) {
      errors.push({
        code: "empty_slot",
        message: "A page has an empty photo slot. Add the missing photo or remove that slot.",
      });
      break;
    }
    if (layoutNeedsPhoto(page.layout) && page.photos.length === 0) {
      errors.push({
        code: "empty_slot",
        message: "A page has an empty photo slot. Add the missing photo or remove that slot.",
      });
      break;
    }
  }
  return errors;
}

/** Actionable checks before page generation and before publish. */
export function preflightBrochure(draft: BrochureDraft, pages = resolveEditorPages(draft)): PreflightResult {
  const errors: PreflightError[] = [];
  if (isPlaceholderAddress(draft.streetAddress)) {
    errors.push({
      code: "address",
      message: "Add the real street address. Placeholders such as Untitled draft or Test #1 cannot go live.",
    });
  }
  if (!identityName(draft.brand)) {
    errors.push({
      code: "identity",
      message: "Add the agent name or the company name on this brochure or in the brand kit.",
    });
  }
  if (!coverPhoto(draft)) {
    errors.push({
      code: "cover",
      message: "Upload a cover photo before generating or publishing this book.",
    });
  }
  const listed = streetNumber(draft.streetAddress);
  if (listed && draft.facts.description) {
    const others = descriptionStreetNumbers(draft.facts.description).filter((number) => number !== listed);
    if (others.length) {
      errors.push({
        code: "description_address",
        message: `The description names a different street number (${others[0]}) than ${draft.streetAddress}.`,
      });
    }
  }
  if (absurdPricePerSqft(draft.facts.pricePerSqft, draft.price, draft.facts.sqft)) {
    errors.push({
      code: "price_per_sqft",
      message: "The price per square foot looks wrong. Check the price, square feet, and $/sq ft.",
    });
  }
  if (draft.city.trim() && !cleanCity(draft.city)) {
    errors.push({
      code: "city",
      message: "City cannot be a ZIP code alone. Add the city name.",
    });
  }
  if (draft.photos.some((photo) => isRawFilename(photo.name))) {
    errors.push({
      code: "filename_heading",
      message: "A photo is still named with its upload filename. Re-upload it or rebuild pages from the listing.",
    });
  }
  errors.push(...pageErrors(pages));
  return errors.length ? { ok: false, errors } : { ok: true };
}

export function preflightMessage(result: PreflightResult) {
  if (result.ok) return "";
  return result.errors.map((error) => error.message).join(" ");
}
