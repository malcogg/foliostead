import type { Sql } from "./db";

export const GENERATE_COOLDOWN_MS = 20_000;
export const ASK_COOLDOWN_MS = 3_000;
export const GENERATE_HOURLY_CAP = 8;
export const ASK_HOURLY_CAP = 40;
export const DRAFT_EDIT_CAP = 5;
export const LIVE_EDIT_CAP = 50;

export type FolioKind = "generate" | "ask";

export type RateLimitResult = { ok: true } | { ok: false; status: 429; error: "rate_limit"; message: string };

function asInt(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string" && value.trim()) {
    const next = Number(value);
    return Number.isFinite(next) ? Math.round(next) : 0;
  }
  return 0;
}

function cooldownMs(kind: FolioKind, unlimited: boolean) {
  if (unlimited) return ASK_COOLDOWN_MS;
  return kind === "generate" ? GENERATE_COOLDOWN_MS : ASK_COOLDOWN_MS;
}

function hourlyCap(kind: FolioKind) {
  return kind === "generate" ? GENERATE_HOURLY_CAP : ASK_HOURLY_CAP;
}

export function rateLimitMessage(kind: FolioKind) {
  return kind === "generate"
    ? "Folio is cooling down. Wait a moment, then build again."
    : "Folio needs a short pause. Wait a moment, then ask again.";
}

/** Cooldown always applies. Unlimited emails skip the hourly cap. */
export async function claimFolioSlot(
  sql: Sql,
  input: { userId: string; brochureId: string | null; kind: FolioKind; unlimited: boolean },
): Promise<RateLimitResult> {
  const cool = cooldownMs(input.kind, input.unlimited);
  const recent = await sql`
    select created_at
    from folio_ai_event
    where clerk_user_id = ${input.userId}
      and kind = ${input.kind}
    order by created_at desc
    limit 1
  `;
  const last = recent[0]?.created_at;
  if (last) {
    const then = last instanceof Date ? last.getTime() : new Date(String(last)).getTime();
    if (Number.isFinite(then) && Date.now() - then < cool) {
      return { ok: false, status: 429, error: "rate_limit", message: rateLimitMessage(input.kind) };
    }
  }
  if (!input.unlimited) {
    const hourly = await sql`
      select count(*)::int as n
      from folio_ai_event
      where clerk_user_id = ${input.userId}
        and kind = ${input.kind}
        and created_at > now() - interval '1 hour'
    `;
    if (asInt(hourly[0]?.n) >= hourlyCap(input.kind)) {
      return { ok: false, status: 429, error: "rate_limit", message: rateLimitMessage(input.kind) };
    }
  }
  await sql`
    insert into folio_ai_event (clerk_user_id, brochure_id, kind)
    values (${input.userId}, ${input.brochureId}, ${input.kind})
  `;
  return { ok: true };
}

export function editCapFor(status: BrochureDraftStatus, unlimited: boolean) {
  if (unlimited) return Number.POSITIVE_INFINITY;
  return status === "live" ? LIVE_EDIT_CAP : DRAFT_EDIT_CAP;
}

type BrochureDraftStatus = "draft" | "live" | "archived";

export async function readFolioEditCount(sql: Sql, brochureId: string, userId: string) {
  const rows = await sql`
    select folio_edit_count, status
    from brochure
    where id = ${brochureId} and clerk_user_id = ${userId}
    limit 1
  `;
  const statusRaw = rows[0]?.status;
  const status: BrochureDraftStatus = statusRaw === "live" || statusRaw === "archived" ? statusRaw : "draft";
  return { count: asInt(rows[0]?.folio_edit_count), status };
}

export async function bumpFolioEditCount(sql: Sql, brochureId: string, userId: string) {
  await sql`
    update brochure
    set folio_edit_count = folio_edit_count + 1,
        updated_at = now()
    where id = ${brochureId} and clerk_user_id = ${userId}
  `;
}
