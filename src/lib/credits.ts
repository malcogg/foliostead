import type { Row, Sql } from "./db";
import type { Grant } from "./payments";

export const PUBLISH_CREDITS = 1000;
export const PUBLISH_REASON = "publish";

export type CreditEntry = {
  id: string;
  when: string;
  what: string;
  amount: string;
};

export type CreditAccount = {
  credits: number;
  label: string;
  dollars: string;
  entries: CreditEntry[];
  sessionIds: string[];
};

export type SpendResult = "charged" | "already" | "insufficient";

export function formatCredits(credits: number) {
  const safe = Number.isFinite(credits) ? Math.max(0, Math.trunc(credits)) : 0;
  const noun = safe === 1 ? "credit" : "credits";
  return {
    credits: safe,
    label: `${safe.toLocaleString("en-US")} ${noun}`,
    dollars: (safe / 100).toLocaleString("en-US", { style: "currency", currency: "USD" }),
  };
}

function asNumber(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function whenLabel(value: unknown) {
  const date = value instanceof Date ? value : new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

/** Ledger grants minus publish spends. Never returns a negative balance. */
export async function readAvailableCredits(sql: Sql, clerkUserId: string): Promise<number> {
  const rows = await sql`
    select
      coalesce((select sum(credits) from credit_ledger where clerk_user_id = ${clerkUserId}), 0)
      - coalesce((select sum(credits) from credit_spend where clerk_user_id = ${clerkUserId}), 0)
      as credits
  `;
  return Math.max(0, Math.trunc(asNumber(rows[0]?.credits)));
}

/** Inserts the ledger row once, then adds credits only when that insert is new. */
export async function grantCredits(sql: Sql, grant: Extract<Grant, { ok: true }>): Promise<"inserted" | "duplicate"> {
  const rows = await sql`
    with inserted as (
      insert into credit_ledger (clerk_user_id, stripe_session_id, pack_usd, credits)
      values (${grant.clerkUserId}, ${grant.sessionId}, ${grant.pack.usd}, ${grant.pack.cr})
      on conflict (stripe_session_id) do nothing
      returning clerk_user_id, credits
    )
    insert into credit_balance (clerk_user_id, credits)
    select clerk_user_id, credits from inserted
    on conflict (clerk_user_id) do update
    set credits = credit_balance.credits + excluded.credits,
        updated_at = now()
    returning clerk_user_id
  `;
  return rows.length > 0 ? "inserted" : "duplicate";
}

/**
 * Debit 1,000 credits for one brochure. The balance row is locked in the same
 * statement so two clicks cannot double-charge or drive the balance below zero.
 */
export async function spendPublishCredits(sql: Sql, clerkUserId: string, brochureId: string): Promise<SpendResult> {
  const rows = await sql`
    with upsert_lock as (
      insert into credit_balance (clerk_user_id, credits)
      values (${clerkUserId}, 0)
      on conflict (clerk_user_id) do update set updated_at = now()
      returning clerk_user_id
    ),
    avail as (
      select
        coalesce((select sum(credits) from credit_ledger where clerk_user_id = ${clerkUserId}), 0)
        - coalesce((select sum(credits) from credit_spend where clerk_user_id = ${clerkUserId}), 0)
        as credits
      from upsert_lock
    ),
    paid as (
      select 1 as ok
      from credit_spend
      where clerk_user_id = ${clerkUserId}
        and brochure_id = cast(${brochureId} as uuid)
        and reason = ${PUBLISH_REASON}
    ),
    debited as (
      update credit_balance
      set credits = greatest(0, (select credits from avail) - ${PUBLISH_CREDITS}),
          updated_at = now()
      where clerk_user_id = ${clerkUserId}
        and (select credits from avail) >= ${PUBLISH_CREDITS}
        and not exists (select 1 from paid)
      returning credits
    ),
    spent as (
      insert into credit_spend (clerk_user_id, brochure_id, credits, reason)
      select ${clerkUserId}, cast(${brochureId} as uuid), ${PUBLISH_CREDITS}, ${PUBLISH_REASON}
      from debited
      on conflict (brochure_id, reason) do nothing
      returning credits
    )
    select
      exists(select 1 from paid) as already_paid,
      exists(select 1 from spent) as charged,
      (select credits from avail) as available
  `;
  const row = rows[0];
  if (row?.already_paid === true || row?.already_paid === "t") return "already";
  if (row?.charged === true || row?.charged === "t") return "charged";
  return "insufficient";
}

export async function readCreditAccount(sql: Sql, clerkUserId: string): Promise<CreditAccount> {
  const credits = await readAvailableCredits(sql, clerkUserId);
  const ledger = await sql`
    select stripe_session_id, pack_usd, credits, created_at
    from credit_ledger
    where clerk_user_id = ${clerkUserId}
    order by created_at desc
    limit 20
  `;
  const spends = await sql`
    select brochure_id, credits, created_at
    from credit_spend
    where clerk_user_id = ${clerkUserId}
    order by created_at desc
    limit 20
  `;
  const formatted = formatCredits(credits);
  const entries = [
    ...ledger.map((row) => entry(row)),
    ...spends.map((row) => spendEntry(row)),
  ].slice(0, 20);
  return {
    ...formatted,
    entries,
    sessionIds: ledger.map((row) => String(row.stripe_session_id ?? "")),
  };
}

function entry(row: Row): CreditEntry {
  const usd = asNumber(row.pack_usd);
  const credits = asNumber(row.credits);
  return {
    id: String(row.stripe_session_id ?? ""),
    when: whenLabel(row.created_at),
    what: `$${usd} pack`,
    amount: `+${credits.toLocaleString("en-US")}`,
  };
}

function spendEntry(row: Row): CreditEntry {
  const credits = asNumber(row.credits);
  return {
    id: `publish:${String(row.brochure_id ?? "")}`,
    when: whenLabel(row.created_at),
    what: "Publish brochure",
    amount: `−${credits.toLocaleString("en-US")} credits`,
  };
}
