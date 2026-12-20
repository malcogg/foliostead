import {
  claimOwnedFlipSlug,
  customerKindOwned,
  isDraftId,
  isDraftKind,
  readMintBookById,
  readOwnedFlipSlug,
  readOwnedMintBookByKind,
  type MintBook,
} from "./brochure-draft";
import type { Sql } from "./db";
import {
  isCustomerFlipKind,
  isFlipKind,
  isSampleFlipKind,
  mintFlipLink,
  type FlipKind,
} from "./flip-link";

export const SAMPLE_MINT_HOURLY_CAP = 10;

export type MintOk = { ok: true; slug: string; path: string };
export type MintFail = { ok: false; status: number; error: string };
export type MintResult = MintOk | MintFail;

export type MintInput = {
  body: unknown;
  clerkOn: boolean;
  userId: string | null;
  sql: Sql | null;
  ipHash: string;
};

function fail(status: number, error: string): MintFail {
  return { ok: false, status, error };
}

function ok(slug: string): MintOk {
  return { ok: true, slug, path: `/b/${slug}` };
}

function field(body: unknown, key: string) {
  if (!body || typeof body !== "object" || !(key in body)) return null;
  return (body as Record<string, unknown>)[key];
}

/** Reserve one of the 10 hourly sample mints for this IP hash. */
export async function claimSampleMint(sql: Sql, ipHash: string) {
  const rows = await sql`
    insert into mint_ip (ip_hash)
    select ${ipHash}
    where (
      select count(*)::int from mint_ip
      where ip_hash = ${ipHash}
        and minted_at > now() - interval '1 hour'
    ) < ${SAMPLE_MINT_HOURLY_CAP}
    returning ip_hash
  `;
  return rows.length > 0;
}

async function mintSample(kind: FlipKind, sql: Sql | null, ipHash: string): Promise<MintResult> {
  if (sql) {
    const allowed = await claimSampleMint(sql, ipHash);
    if (!allowed) return fail(429, "rate_limit");
  }
  try {
    return ok(mintFlipLink(kind));
  } catch {
    return fail(500, "link service unavailable");
  }
}

async function storeOwnerSlug(sql: Sql, book: MintBook, userId: string, kind: FlipKind) {
  if (book.flipSlug) return ok(book.flipSlug);
  let slug: string;
  try {
    slug = mintFlipLink(kind);
  } catch {
    return fail(500, "link service unavailable");
  }
  const claimed = await claimOwnedFlipSlug(sql, book.id, userId, slug);
  if (claimed) return ok(claimed);
  const stored = await readOwnedFlipSlug(sql, book.id, userId);
  if (stored) return ok(stored);
  return fail(500, "link service unavailable");
}

function customerKind(book: MintBook): FlipKind | null {
  if (isDraftKind(book.kind) || !isCustomerFlipKind(book.kind)) return null;
  return book.kind;
}

async function mintOwnedBook(sql: Sql, book: MintBook, userId: string): Promise<MintResult> {
  if (book.clerkUserId !== userId) return fail(403, "forbidden");
  const kind = customerKind(book);
  if (!kind) return fail(400, "unknown brochure");
  return storeOwnerSlug(sql, book, userId, kind);
}

async function mintCustomer(input: MintInput, brochureId: string | null, kind: string | null) {
  if (!input.clerkOn) return fail(503, "not_connected");
  if (!input.userId) return fail(401, "unauthorized");
  if (!input.sql) return fail(503, "not_connected");

  if (brochureId) {
    if (!isDraftId(brochureId)) return fail(400, "unknown brochure");
    const book = await readMintBookById(input.sql, brochureId);
    if (!book) return fail(404, "not_found");
    if (kind && book.kind !== kind) return fail(400, "unknown brochure");
    return mintOwnedBook(input.sql, book, input.userId);
  }

  if (!kind || !isCustomerFlipKind(kind)) return fail(400, "unknown brochure");
  const owned = await readOwnedMintBookByKind(input.sql, kind, input.userId);
  if (owned) return mintOwnedBook(input.sql, owned, input.userId);
  if (await customerKindOwned(input.sql, kind)) return fail(403, "forbidden");
  return fail(404, "not_found");
}

/** Sample kinds stay public. A customer book mints only for its Clerk owner, and only once. */
export async function mintFlipbook(input: MintInput): Promise<MintResult> {
  const brochureIdRaw = field(input.body, "brochureId");
  const kindRaw = field(input.body, "kind");
  const brochureId = typeof brochureIdRaw === "string" ? brochureIdRaw : null;
  const kind = typeof kindRaw === "string" ? kindRaw : null;

  if (brochureId) return mintCustomer(input, brochureId, kind);
  if (isSampleFlipKind(kind)) return mintSample(kind, input.sql, input.ipHash);
  if (isFlipKind(kind) || kind === null) {
    if (kind && isCustomerFlipKind(kind)) return mintCustomer(input, null, kind);
  }
  return fail(400, "unknown brochure");
}
