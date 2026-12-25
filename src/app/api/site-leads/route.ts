import { getSql } from "@/lib/db";
import { clientIp, hashIp, honeypotFilled } from "@/lib/guard";
import { claimSlot, deliverResend, releaseQuota } from "@/lib/outbound";
import {
  countRecentSiteLeads,
  insertSiteLead,
  readSiteLead,
  SITE_LEAD_HOURLY_CAP,
  siteLeadMail,
} from "@/lib/site-leads";

function json(body: { ok: boolean; error?: string }, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

async function alertLead(sql: NonNullable<ReturnType<typeof getSql>>, lead: NonNullable<ReturnType<typeof readSiteLead>>, ipHash: string) {
  if (!process.env.RESEND_API_KEY) return;
  const slot = await claimSlot(sql, ipHash);
  if (slot !== "ok") return;
  const mail = siteLeadMail(lead);
  const to = process.env.SITE_LEAD_TO || process.env.BROCHURE_REQUEST_TO || "michaelmsi26cc@outlook.com";
  try {
    const id = await deliverResend({
      to,
      replyTo: lead.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
    if (!id) await releaseQuota(sql);
  } catch {
    await releaseQuota(sql);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (honeypotFilled(body)) return json({ ok: false, error: "bad_request" }, 400);
  const lead = readSiteLead(body);
  if (!lead) return json({ ok: false, error: "bad_request" }, 400);
  const sql = getSql();
  if (!sql) return json({ ok: false, error: "not_connected" }, 503);

  const ipHash = hashIp(clientIp(request));
  try {
    const recent = await countRecentSiteLeads(sql, ipHash);
    if (recent >= SITE_LEAD_HOURLY_CAP) return json({ ok: false, error: "rate_limit" }, 429);
    await insertSiteLead(sql, lead, ipHash);
  } catch {
    return json({ ok: false, error: "not_connected" }, 503);
  }

  try {
    await alertLead(sql, lead, ipHash);
  } catch {
    // The lead is already stored. Mail is best-effort.
  }
  return json({ ok: true }, 200);
}
