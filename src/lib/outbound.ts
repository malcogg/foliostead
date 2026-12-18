import type { Row, Sql } from "./db";
import { getSql } from "./db";
import { oneEmail } from "./guard";

export const DAILY_CAP = 90;
export const HOURLY_CAP = 5;

export const FROM_ADDRESS = "Foliostead <share@foliostead.app>";

export type MailError = "not_connected" | "bad_request" | "rate_limit" | "daily_limit" | "not_sent";

export type MailResult = { ok: true } | { ok: false; error: MailError };

export type Outbound = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
};

export type MailIo = {
  sql: Sql;
  deliver: (mail: Outbound) => Promise<string | null>;
};

export function mailJson(result: MailResult) {
  const status = !result.ok
    ? result.error === "bad_request"
      ? 400
      : result.error === "rate_limit" || result.error === "daily_limit"
        ? 429
        : result.error === "not_connected"
          ? 503
          : 502
    : 200;
  return Response.json(result, { status, headers: { "cache-control": "no-store" } });
}

export function textField(row: Row, key: string): string {
  const value = row[key];
  return typeof value === "string" ? value : "";
}

/** Reserve one of the 90 daily sends, then one of the 5 hourly sends for this address. */
export async function claimSlot(sql: Sql, ipHash: string): Promise<"ok" | "rate_limit" | "daily_limit"> {
  const quota = await sql`
    insert into email_quota (day, sent, deferred)
    values ((now() at time zone 'America/New_York')::date, 1, 0)
    on conflict (day) do update
    set sent = email_quota.sent + 1
    where email_quota.sent < ${DAILY_CAP}
    returning sent
  `;
  if (quota.length === 0) return "daily_limit";
  const ip = await sql`
    insert into send_ip (ip_hash)
    select ${ipHash}
    where (
      select count(*)::int from send_ip
      where ip_hash = ${ipHash}
        and sent_at > now() - interval '1 hour'
    ) < ${HOURLY_CAP}
    returning ip_hash
  `;
  if (ip.length === 0) {
    await releaseQuota(sql);
    return "rate_limit";
  }
  return "ok";
}

export async function releaseQuota(sql: Sql) {
  await sql`
    update email_quota
    set sent = greatest(sent - 1, 0)
    where day = (now() at time zone 'America/New_York')::date
  `;
}

/** One recipient. Reply-To is whatever the caller already chose. */
export function resendBody(mail: Outbound, from: string) {
  const to = oneEmail(mail.to);
  const replyTo = oneEmail(mail.replyTo);
  if (!to || !replyTo) return null;
  return {
    from,
    to: [to],
    reply_to: replyTo,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  };
}

export async function deliverResend(mail: Outbound): Promise<string | null> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  const from = process.env.BROCHURE_FROM || FROM_ADDRESS;
  const body = resendBody(mail, from);
  if (!body) return null;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
      "idempotency-key": crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { id?: unknown };
  return typeof data.id === "string" && data.id ? data.id : null;
}

export function mailIo(io?: MailIo): MailIo | null {
  if (!process.env.DATABASE_URL || !process.env.RESEND_API_KEY) return null;
  if (io) return io;
  const sql = getSql();
  if (!sql) return null;
  return { sql, deliver: deliverResend };
}
