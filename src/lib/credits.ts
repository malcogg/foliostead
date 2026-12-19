import type { Row, Sql } from "./db";
import type { Grant } from "./payments";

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

export async function readCreditAccount(sql: Sql, clerkUserId: string): Promise<CreditAccount> {
  const balance = await sql`select credits from credit_balance where clerk_user_id = ${clerkUserId}`;
  const ledger = await sql`
    select stripe_session_id, pack_usd, credits, created_at
    from credit_ledger
    where clerk_user_id = ${clerkUserId}
    order by created_at desc
    limit 20
  `;
  const credits = asNumber(balance[0]?.credits);
  const formatted = formatCredits(credits);
  return {
    ...formatted,
    entries: ledger.map((row) => entry(row)),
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
