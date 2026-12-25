import type { DraftBrand, DraftPhoto } from "./brochure-draft";

const RAW_FILENAME = /\.(jpe?g|png|webp)$/i;
const BUCKET_CHAPTER = /^(gallery|overview|arrival\s*\/\s*cover|photos?|details\s*&\s*contact|highlights)$/i;
const ZERO_FACT = /^\$?0+([.,]0+)?$/;
const PLACEHOLDER_ADDRESS = /^(untitled draft|test\s*#?\s*\d+)$/i;
const FAKE_IDENTITY = /^(brochure|b|agent|workspace)$/i;

/** True when a heading or caption is a raw upload filename. */
export function isRawFilename(value: string) {
  return RAW_FILENAME.test(value.trim());
}

/** Keep a fact only when it is present and not a bare zero. */
export function realFact(value: string) {
  const next = value.trim();
  if (!next) return "";
  if (ZERO_FACT.test(next.replace(/,/g, ""))) return "";
  return next;
}

/** A city needs a letter. A bare ZIP is not a city. */
export function cleanCity(city: string) {
  const next = city.trim();
  return /[A-Za-z]/.test(next) ? next : "";
}

export function isPlaceholderAddress(address: string) {
  const next = address.trim();
  return !next || PLACEHOLDER_ADDRESS.test(next);
}

export function realIdentity(value: string) {
  const next = value.trim();
  if (!next || FAKE_IDENTITY.test(next)) return "";
  return next;
}

/** Full company name, else the agent name. Never "Brochure". */
export function identityName(brand: Pick<DraftBrand, "companyName" | "contactName">) {
  return realIdentity(brand.companyName) || realIdentity(brand.contactName);
}

export function brandIsEmpty(brand: DraftBrand) {
  return (
    !brand.companyName.trim() &&
    !brand.contactName.trim() &&
    !brand.contactPhone.trim() &&
    !brand.contactEmail.trim() &&
    !(brand.logoSrc ?? "").trim() &&
    !(brand.headshotSrc ?? "").trim()
  );
}

/** Chapter or a cleaned label. Never a raw filename or a bucket name such as Gallery. */
export function photoLabel(photo: Pick<DraftPhoto, "name" | "chapter">) {
  const name = photo.name.trim();
  if (name && !isRawFilename(name) && !BUCKET_CHAPTER.test(name)) return name;
  const chapter = photo.chapter.trim();
  if (chapter && !isRawFilename(chapter) && !BUCKET_CHAPTER.test(chapter)) return chapter;
  return "Photo";
}

export function streetNumber(address: string) {
  const match = address.trim().match(/^(\d+[A-Za-z]?)/);
  return match?.[1] ?? "";
}

export function descriptionStreetNumbers(description: string) {
  return [...description.matchAll(/\b(\d{1,6})\s+[A-Za-z]/g)].map((match) => match[1] ?? "").filter(Boolean);
}

export function parseMoney(value: string) {
  const next = value.replace(/[^0-9.]/g, "");
  if (!next) return null;
  const amount = Number(next);
  return Number.isFinite(amount) ? amount : null;
}

/** Absurd when a stored or computed dollars-per-square-foot is above $5,000. */
export function absurdPricePerSqft(pricePerSqft: string, price: string, sqft: string) {
  const stored = parseMoney(pricePerSqft);
  if (stored != null && stored > 5000) return true;
  const dollars = parseMoney(price);
  const feet = parseMoney(sqft);
  if (dollars != null && feet != null && feet > 0 && dollars / feet > 5000) return true;
  return false;
}
