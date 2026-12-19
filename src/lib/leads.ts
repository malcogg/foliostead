import { oneEmail } from "./guard";
import { claimSlot, mailIo, releaseQuota, textField, type MailIo, type MailResult } from "./outbound";

const TIMES = new Set(["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM", "Flexible"]);

export type LeadInput = {
  name: string;
  email: string;
  phone: string;
  url: string;
  date: string;
  time: string;
};

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split("-").map((part) => Number(part));
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function readLead(body: unknown, host: string): LeadInput | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const name = clean(row.name, 80);
  const email = oneEmail(row.email);
  const phone = clean(row.phone, 40);
  const date = clean(row.date, 10);
  const time = clean(row.time, 20);
  const digits = phone.match(/\d/g) || [];
  if (!name || !email || digits.length < 7) return null;
  if (date && !validDate(date)) return null;
  if (time && !TIMES.has(time)) return null;
  let url: URL;
  try {
    url = new URL(clean(row.url, 500));
  } catch {
    return null;
  }
  const protocolOk = url.protocol === "https:" || url.protocol === "http:";
  if (url.host !== host || !protocolOk) return null;
  if (!/^\/b\/[^/]+$/.test(url.pathname)) return null;
  url.search = "";
  url.hash = "";
  return { name, email, phone, url: url.toString(), date, time };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) =>
    ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;",
  );
}

export function leadContent(input: {
  address: string;
  price: string;
  url: string;
  name: string;
  email: string;
  phone: string;
  showing: string;
}) {
  const lines = [input.address];
  if (input.price) lines.push(input.price);
  lines.push("", input.name, input.email, input.phone);
  if (input.showing) lines.push(input.showing);
  lines.push("", "Open the brochure:", input.url);
  const text = lines.join("\n");
  const price = input.price ? `<p>${escapeHtml(input.price)}</p>` : "";
  const showing = input.showing ? `<p>${escapeHtml(input.showing)}</p>` : "";
  const html = `<!doctype html><html lang="en"><body><h1>${escapeHtml(input.address)}</h1>${price}<p>${escapeHtml(input.name)}<br>${escapeHtml(input.email)}<br>${escapeHtml(input.phone)}</p>${showing}<p>Open the brochure:<br><a href="${escapeHtml(input.url)}">${escapeHtml(input.url)}</a></p></body></html>`;
  return { subject: `Inquiry: ${input.address}`, text, html };
}

/**
 * Save the lead, then email that book's agent.
 * Reply-To is the visitor. Ok only after both succeed.
 */
export async function saveAndAlert(lead: LeadInput, kind: string, ipHash: string, io?: MailIo): Promise<MailResult> {
  const gate = mailIo(io);
  if (!gate) return { ok: false, error: "not_connected" };
  const { sql, deliver } = gate;
  let claimed = false;
  try {
    const books = await sql`
      select b.id, b.street_address, b.price, b.clerk_user_id, a.email as agent_email
      from brochure b
      join agent a on a.id = b.agent_id
      where b.kind = ${kind}
    `;
    const book = books[0];
    if (!book) return { ok: false, error: "bad_request" };
    const id = textField(book, "id");
    const address = textField(book, "street_address");
    const price = textField(book, "price");
    const agentEmail = textField(book, "agent_email");
    const ownerId = textField(book, "clerk_user_id") || null;
    if (!id || !agentEmail || !address) return { ok: false, error: "bad_request" };
    const showing = [lead.date, lead.time].filter(Boolean).join(" · ");
    const leadKind = showing ? "showing" : "info";
    const slot = await claimSlot(sql, ipHash);
    if (slot !== "ok") return { ok: false, error: slot };
    claimed = true;
    const saved = await sql`
      insert into lead (brochure_id, clerk_user_id, kind, name, email, phone, showing, status)
      values (${id}::uuid, ${ownerId}, ${leadKind}, ${lead.name}, ${lead.email}, ${lead.phone}, ${showing || null}, 'saved')
      returning id
    `;
    const leadId = textField(saved[0] || {}, "id");
    if (!leadId) {
      await releaseQuota(sql);
      return { ok: false, error: "not_sent" };
    }
    const mail = leadContent({
      address,
      price,
      url: lead.url,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      showing,
    });
    const providerId = await deliver({
      to: agentEmail,
      replyTo: lead.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
    if (!providerId) {
      await sql`update lead set status = 'failed' where id = ${leadId}::uuid`;
      await releaseQuota(sql);
      return { ok: false, error: "not_sent" };
    }
    await sql`
      update lead set status = 'sent', provider_message_id = ${providerId}
      where id = ${leadId}::uuid
    `;
    return { ok: true };
  } catch {
    if (claimed) {
      try {
        await releaseQuota(sql);
      } catch {
        // The caller still hears that the email did not send.
      }
    }
    return { ok: false, error: "not_sent" };
  }
}
