import { randomUUID } from "crypto";
import type { BrandColors } from "./demo/fixtures";
import { foliosteadColors } from "./demo/fixtures";
import type { Row, Sql } from "./db";
import { readBookDesign, type BookDesign } from "./brochure-designs";
import { readBookFormat, type BookFormat } from "./brochure-formats";
import { readStylePack, type StylePackId } from "./style-packs";
import { allowedPhotoSrc, pagesFromStored, readPages, type EditorPage } from "./editor-pages";
import { isFlipKind } from "./flip-link";
import { isBlockedSource, readHttpUrl } from "./source-blocklist";

export const LOCAL_DRAFT_ID = "local";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type DraftFacts = {
  beds: string;
  baths: string;
  sqft: string;
  built: string;
  pricePerSqft: string;
  hoa: string;
  mls: string;
  parking: string;
  openHouse: string;
  description: string;
  features: string[];
  phone: string;
  email: string;
  license: string;
};

export type DraftPhoto = {
  id: string;
  name: string;
  chapter: string;
  cover: boolean;
  src?: string;
};

export type DraftBrand = {
  companyName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  logoSrc?: string;
  headshotSrc?: string;
  colors: BrandColors;
};

export type DraftStyle = {
  layout: "portrait" | "wide" | "cinematic";
  format: BookFormat;
  design: BookDesign;
  pack?: StylePackId;
  theater: boolean;
  links: boolean;
  wide: boolean;
  chapters: boolean;
  readingLight: boolean;
  dragTurn: boolean;
  photoMotion: boolean;
  matchingPdf: boolean;
};

export type BrochureDraft = {
  id: string;
  streetAddress: string;
  city: string;
  price: string;
  kind: string;
  status: "draft" | "live" | "archived";
  sourceKind: string;
  sourceUrl: string;
  rightsConfirmed: boolean;
  facts: DraftFacts;
  photos: DraftPhoto[];
  brand: DraftBrand;
  style: DraftStyle;
  pages: EditorPage[];
  flipSlug?: string | null;
};

export type DraftCreate = {
  streetAddress: string;
  city: string;
  price: string;
  sourceKind: "manual" | "link" | "upload";
  sourceUrl: string;
  rightsConfirmed: boolean;
  facts: DraftFacts;
};

export type DraftPatch = {
  streetAddress?: string;
  city?: string;
  price?: string;
  rightsConfirmed?: boolean;
  facts?: DraftFacts;
  photos?: DraftPhoto[];
  brand?: DraftBrand;
  style?: DraftStyle;
  pages?: EditorPage[];
  status?: "draft" | "live" | "archived";
};

export const emptyFacts: DraftFacts = {
  beds: "",
  baths: "",
  sqft: "",
  built: "",
  pricePerSqft: "",
  hoa: "",
  mls: "",
  parking: "",
  openHouse: "",
  description: "",
  features: [],
  phone: "",
  email: "",
  license: "",
};

export const emptyBrand: DraftBrand = {
  companyName: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  logoSrc: "",
  headshotSrc: "",
  colors: { ...foliosteadColors },
};

export const defaultStyle: DraftStyle = {
  layout: "wide",
  format: "flipbook",
  design: "classic",
  pack: "classic",
  theater: true,
  links: true,
  wide: true,
  chapters: true,
  readingLight: true,
  dragTurn: true,
  photoMotion: true,
  matchingPdf: true,
};

export function isDraftId(value: string) {
  return UUID.test(value);
}

export function isDraftKind(kind: string) {
  return kind.startsWith("draft-");
}

export type MintBook = {
  id: string;
  kind: string;
  clerkUserId: string | null;
  flipSlug: string | null;
};

function mintBook(row: Row | undefined): MintBook | null {
  if (!row) return null;
  const id = text(row, "id");
  if (!id) return null;
  const owner = text(row, "clerk_user_id");
  const slug = text(row, "flip_slug");
  return {
    id,
    kind: text(row, "kind"),
    clerkUserId: owner || null,
    flipSlug: slug || null,
  };
}

function text(row: Row | undefined, key: string) {
  const value = row?.[key];
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const next = value.replace(/[\r\n]+/g, " ").trim();
  if (next.length > max) return null;
  return next;
}

function clipMultiline(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const next = value.trim();
  if (next.length > max) return null;
  return next;
}

function jsonValue(value: unknown) {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  return value ?? null;
}

function hex(value: unknown) {
  if (typeof value !== "string") return null;
  const next = value.trim();
  return /^#[0-9A-Fa-f]{6}$/.test(next) ? next : null;
}

function colors(value: unknown): BrandColors | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const paper = hex(row.paper);
  const ink = hex(row.ink);
  const accent = hex(row.accent);
  const muted = hex(row.muted);
  if (!paper || !ink || !accent || !muted) return null;
  return { paper, ink, accent, muted };
}

export function readFacts(value: unknown): DraftFacts {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const features = Array.isArray(row.features)
    ? row.features.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, 24)
    : [];
  return {
    beds: clip(row.beds, 40) ?? "",
    baths: clip(row.baths, 40) ?? "",
    sqft: clip(row.sqft, 40) ?? "",
    built: clip(row.built, 20) ?? "",
    pricePerSqft: clip(row.pricePerSqft, 40) ?? "",
    hoa: clip(row.hoa, 80) ?? "",
    mls: clip(row.mls, 40) ?? "",
    parking: clip(row.parking, 80) ?? "",
    openHouse: clip(row.openHouse, 80) ?? "",
    description: clipMultiline(row.description, 4000) ?? "",
    features,
    phone: clip(row.phone, 40) ?? "",
    email: clip(row.email, 120) ?? "",
    license: clip(row.license, 40) ?? "",
  };
}

export function readPhotos(value: unknown): DraftPhoto[] {
  if (!Array.isArray(value)) return [];
  const photos: DraftPhoto[] = [];
  for (const item of value.slice(0, 80)) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const id = clip(row.id, 80);
    const name = clip(row.name, 180);
    const chapter = clip(row.chapter, 80);
    if (!id || !name || !chapter) continue;
    const src = typeof row.src === "string" ? row.src.trim() : "";
    photos.push({
      id,
      name,
      chapter,
      cover: row.cover === true,
      ...(src && allowedPhotoSrc(src) ? { src } : {}),
    });
  }
  return photos;
}

function brandSrc(value: unknown) {
  if (typeof value !== "string") return "";
  const src = value.trim();
  return src && allowedPhotoSrc(src) ? src : "";
}

export function readBrand(value: unknown): DraftBrand {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    companyName: clip(row.companyName, 120) ?? "",
    contactName: clip(row.contactName, 120) ?? "",
    contactPhone: clip(row.contactPhone, 40) ?? "",
    contactEmail: clip(row.contactEmail, 120) ?? "",
    logoSrc: brandSrc(row.logoSrc),
    headshotSrc: brandSrc(row.headshotSrc),
    colors: colors(row.colors) ?? { ...foliosteadColors },
  };
}

export function readStyle(value: unknown): DraftStyle {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const layout = row.layout === "portrait" || row.layout === "cinematic" ? row.layout : "wide";
  const flag = (key: keyof DraftStyle, fallback: boolean) =>
    typeof row[key] === "boolean" ? (row[key] as boolean) : fallback;
  return {
    layout,
    format: readBookFormat(row.format),
    design: readBookDesign(row.design),
    pack: readStylePack(row.pack) ?? (readBookDesign(row.design) === "classic" ? "classic" : undefined),
    theater: flag("theater", true),
    links: flag("links", true),
    wide: flag("wide", true),
    chapters: flag("chapters", true),
    readingLight: flag("readingLight", true),
    dragTurn: flag("dragTurn", true),
    photoMotion: flag("photoMotion", true),
    matchingPdf: flag("matchingPdf", true),
  };
}

function fromRow(row: Row | undefined): BrochureDraft | null {
  if (!row) return null;
  const id = text(row, "id");
  if (!id) return null;
  const status = text(row, "status");
  return {
    id,
    streetAddress: text(row, "street_address"),
    city: text(row, "city"),
    price: text(row, "price"),
    kind: text(row, "kind"),
    status: status === "live" || status === "archived" ? status : "draft",
    sourceKind: text(row, "source_kind"),
    sourceUrl: text(row, "source_url"),
    rightsConfirmed: row.rights_confirmed === true || row.rights_confirmed === "t",
    facts: readFacts(jsonValue(row.facts)),
    photos: readPhotos(jsonValue(row.photos)),
    brand: readBrand(jsonValue(row.brand)),
    style: readStyle(jsonValue(row.style)),
    pages: pagesFromStored(jsonValue(row.pages)),
    flipSlug: text(row, "flip_slug") || null,
  };
}

export function keylessDraft(): BrochureDraft {
  return {
    id: LOCAL_DRAFT_ID,
    streetAddress: "",
    city: "",
    price: "",
    kind: "draft-local",
    status: "draft",
    sourceKind: "manual",
    sourceUrl: "",
    rightsConfirmed: false,
    facts: { ...emptyFacts },
    photos: [],
    brand: { ...emptyBrand, colors: { ...foliosteadColors } },
    style: { ...defaultStyle },
    pages: [],
    flipSlug: null,
  };
}

export function readDraftCreate(body: unknown): DraftCreate | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const sourceKind = row.sourceKind;
  if (sourceKind !== "manual" && sourceKind !== "link" && sourceKind !== "upload") return null;
  const streetAddress = clip(row.streetAddress ?? "", 180);
  const city = clip(row.city ?? "", 120);
  const price = clip(row.price ?? "", 40);
  if (streetAddress == null || city == null || price == null) return null;
  if (row.rightsConfirmed !== true) return null;
  let sourceUrl = "";
  if (sourceKind === "link") {
    const parsed = readHttpUrl(row.sourceUrl);
    if (!parsed || isBlockedSource(parsed)) return null;
    sourceUrl = parsed;
  }
  const facts = readFacts(row.facts);
  if (typeof row.beds === "string") facts.beds = clip(row.beds, 40) ?? facts.beds;
  if (typeof row.baths === "string") facts.baths = clip(row.baths, 40) ?? facts.baths;
  return {
    streetAddress,
    city,
    price,
    sourceKind,
    sourceUrl,
    rightsConfirmed: true,
    facts,
  };
}

export function readDraftPatch(body: unknown): DraftPatch | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const patch: DraftPatch = {};
  if ("streetAddress" in row) {
    const streetAddress = clip(row.streetAddress, 180);
    if (streetAddress == null) return null;
    patch.streetAddress = streetAddress;
  }
  if ("city" in row) {
    const city = clip(row.city, 120);
    if (city == null) return null;
    patch.city = city;
  }
  if ("price" in row) {
    const price = clip(row.price, 40);
    if (price == null) return null;
    patch.price = price;
  }
  if ("rightsConfirmed" in row) {
    if (typeof row.rightsConfirmed !== "boolean") return null;
    patch.rightsConfirmed = row.rightsConfirmed;
  }
  if ("facts" in row) patch.facts = readFacts(row.facts);
  if ("photos" in row) patch.photos = readPhotos(row.photos);
  if ("brand" in row) patch.brand = readBrand(row.brand);
  if ("style" in row) patch.style = readStyle(row.style);
  if ("pages" in row) {
    const pages = readPages(row.pages);
    if (!pages) return null;
    patch.pages = pages;
  }
  if ("status" in row) {
    if (row.status !== "draft" && row.status !== "live" && row.status !== "archived") return null;
    patch.status = row.status;
  }
  return Object.keys(patch).length ? patch : null;
}

function ownerSlug(clerkUserId: string) {
  const clean = clerkUserId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
  return `owner-${clean || "user"}`;
}

async function ensureCompany(sql: Sql, clerkUserId: string, name: string) {
  const existing = await sql`
    select id
    from company
    where clerk_user_id = ${clerkUserId}
    limit 1
  `;
  if (existing[0]) return text(existing[0], "id");
  const inserted = await sql`
    insert into company (name, clerk_user_id)
    values (${name || "Workspace"}, ${clerkUserId})
    returning id
  `;
  return text(inserted[0], "id");
}

async function ensureAgent(
  sql: Sql,
  clerkUserId: string,
  companyId: string,
  brand: DraftBrand,
) {
  const existing = await sql`
    select id
    from agent
    where clerk_user_id = ${clerkUserId}
    limit 1
  `;
  if (existing[0]) return text(existing[0], "id");
  const inserted = await sql`
    insert into agent (company_id, name, email, phone, slug, clerk_user_id)
    values (
      ${companyId},
      ${brand.contactName || brand.companyName || ""},
      ${brand.contactEmail},
      ${brand.contactPhone},
      ${ownerSlug(clerkUserId)},
      ${clerkUserId}
    )
    returning id
  `;
  return text(inserted[0], "id");
}

/** Load one brochure row for minting. Missing id is null. */
export async function readMintBookById(sql: Sql, brochureId: string) {
  if (!isDraftId(brochureId)) return null;
  const rows = await sql`
    select id, kind, clerk_user_id, flip_slug
    from brochure
    where id = ${brochureId}
    limit 1
  `;
  return mintBook(rows[0]);
}

/** Load the signed-in owner's book for this flip kind. */
export async function readOwnedMintBookByKind(sql: Sql, kind: string, clerkUserId: string) {
  if (!clerkUserId || !kind) return null;
  const rows = await sql`
    select id, kind, clerk_user_id, flip_slug
    from brochure
    where kind = ${kind} and clerk_user_id = ${clerkUserId}
    limit 1
  `;
  return mintBook(rows[0]);
}

/** True when some signed-in owner already holds this customer kind. */
export async function customerKindOwned(sql: Sql, kind: string) {
  if (!kind) return false;
  const rows = await sql`
    select id
    from brochure
    where kind = ${kind} and clerk_user_id is not null
    limit 1
  `;
  return Boolean(rows[0]);
}

/**
 * First writer stores the slug. A concurrent mint updates nothing, and the caller re-reads.
 */
export async function claimOwnedFlipSlug(
  sql: Sql,
  brochureId: string,
  clerkUserId: string,
  slug: string,
) {
  if (!clerkUserId || !isDraftId(brochureId) || !slug) return null;
  const rows = await sql`
    update brochure
    set flip_slug = ${slug}
    where id = ${brochureId} and clerk_user_id = ${clerkUserId} and flip_slug is null
    returning flip_slug
  `;
  const stored = text(rows[0], "flip_slug");
  return stored || null;
}

export async function readOwnedFlipSlug(sql: Sql, brochureId: string, clerkUserId: string) {
  if (!clerkUserId || !isDraftId(brochureId)) return null;
  const rows = await sql`
    select flip_slug
    from brochure
    where id = ${brochureId} and clerk_user_id = ${clerkUserId}
    limit 1
  `;
  const stored = text(rows[0], "flip_slug");
  return stored || null;
}

/** Load a live book by its permanent slug. Draft and archived rows stay hidden. */
export async function readLiveDraftBySlug(sql: Sql, slug: string) {
  if (!slug) return null;
  const rows = await sql`
    select id, street_address, city, price, kind, status, source_kind, source_url, rights_confirmed,
           facts, photos, brand, style, pages, flip_slug
    from brochure
    where flip_slug = ${slug} and status = 'live'
    limit 1
  `;
  return fromRow(rows[0]);
}

/** Mark one owned book live. The slug must already be stored. */
export async function markOwnedDraftLive(sql: Sql, brochureId: string, clerkUserId: string) {
  if (!clerkUserId || !isDraftId(brochureId)) return null;
  const rows = await sql`
    update brochure
    set status = 'live',
        updated_at = now()
    where id = ${brochureId} and clerk_user_id = ${clerkUserId} and flip_slug is not null
    returning id, street_address, city, price, kind, status, source_kind, source_url, rights_confirmed,
              facts, photos, brand, style, pages, flip_slug
  `;
  return fromRow(rows[0]);
}

/** Load one draft owned by this Clerk user. Missing or another owner's row is null. */
export async function readOwnedDraft(sql: Sql, draftId: string, clerkUserId: string) {
  if (!clerkUserId || !isDraftId(draftId)) return null;
  const rows = await sql`
    select id, street_address, city, price, kind, status, source_kind, source_url, rights_confirmed,
           facts, photos, brand, style, pages, flip_slug
    from brochure
    where id = ${draftId} and clerk_user_id = ${clerkUserId}
    limit 1
  `;
  return fromRow(rows[0]);
}

export async function createOwnedDraft(
  sql: Sql,
  clerkUserId: string,
  input: DraftCreate,
  brand: DraftBrand,
) {
  if (!clerkUserId) throw new Error("missing user");
  const companyId = await ensureCompany(sql, clerkUserId, brand.companyName);
  if (!companyId) throw new Error("missing company");
  const agentId = await ensureAgent(sql, clerkUserId, companyId, brand);
  if (!agentId) throw new Error("missing agent");
  const kind = `draft-${randomUUID()}`;
  if (isFlipKind(kind)) throw new Error("reserved kind");
  const facts = JSON.stringify(input.facts);
  const photos = JSON.stringify([]);
  const brandJson = JSON.stringify(brand);
  const style = JSON.stringify(defaultStyle);
  const rows = await sql`
    insert into brochure (
      company_id, agent_id, kind, street_address, price, clerk_user_id, status, city,
      source_kind, source_url, rights_confirmed, facts, photos, brand, style, pages, updated_at
    )
    values (
      ${companyId}, ${agentId}, ${kind}, ${input.streetAddress}, ${input.price}, ${clerkUserId},
      'draft', ${input.city}, ${input.sourceKind}, ${input.sourceUrl}, ${input.rightsConfirmed},
      ${facts}::jsonb, ${photos}::jsonb, ${brandJson}::jsonb, ${style}::jsonb, '[]'::jsonb, now()
    )
    returning id, street_address, city, price, kind, status, source_kind, source_url, rights_confirmed,
              facts, photos, brand, style, pages, flip_slug
  `;
  const draft = fromRow(rows[0]);
  if (!draft) throw new Error("not saved");
  return draft;
}

/** Update one draft owned by this Clerk user. Another owner's id updates nothing. */
export async function patchOwnedDraft(
  sql: Sql,
  draftId: string,
  clerkUserId: string,
  patch: DraftPatch,
) {
  const current = await readOwnedDraft(sql, draftId, clerkUserId);
  if (!current) return null;
  const next: BrochureDraft = {
    ...current,
    streetAddress: patch.streetAddress ?? current.streetAddress,
    city: patch.city ?? current.city,
    price: patch.price ?? current.price,
    rightsConfirmed: patch.rightsConfirmed ?? current.rightsConfirmed,
    facts: patch.facts ?? current.facts,
    photos: patch.photos ?? current.photos,
    brand: patch.brand ?? current.brand,
    style: patch.style ?? current.style,
    pages: patch.pages ?? current.pages,
    status: patch.status ?? current.status,
  };
  const facts = JSON.stringify(next.facts);
  const photos = JSON.stringify(next.photos);
  const brand = JSON.stringify(next.brand);
  const style = JSON.stringify(next.style);
  const pages = JSON.stringify(next.pages);
  const rows = await sql`
    update brochure
    set street_address = ${next.streetAddress},
        city = ${next.city},
        price = ${next.price},
        rights_confirmed = ${next.rightsConfirmed},
        facts = ${facts}::jsonb,
        photos = ${photos}::jsonb,
        brand = ${brand}::jsonb,
        style = ${style}::jsonb,
        pages = ${pages}::jsonb,
        status = ${next.status},
        updated_at = now()
    where id = ${draftId} and clerk_user_id = ${clerkUserId}
    returning id, street_address, city, price, kind, status, source_kind, source_url, rights_confirmed,
              facts, photos, brand, style, pages, flip_slug
  `;
  return fromRow(rows[0]);
}
