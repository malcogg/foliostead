import { oneEmail } from "./guard";
import { mailIo, releaseQuota, textField, claimSlot, type MailIo, type MailResult } from "./outbound";

export type BrochureSend = {
  to: string;
  url: string;
  address: string;
  price: string;
  agent: string;
};

const PRICE = /^\$[\d,]+$/;

export const LIVE_BOOKS = ["a1a3d", "ls3d"] as const;
export type LiveBook = (typeof LIVE_BOOKS)[number];

export function isLiveBook(kind: string): kind is LiveBook {
  return kind === "a1a3d" || kind === "ls3d";
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

export function readSend(body: unknown, host: string): BrochureSend | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  if (Array.isArray(row.to)) return null;
  const to = oneEmail(row.to);
  const address = clean(row.address, 160);
  const agent = clean(row.agent, 80);
  const price = clean(row.price, 24);
  if (!to || !address || !agent) return null;
  if (price && !PRICE.test(price)) return null;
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
  return { to, url: url.toString(), address, price, agent };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) =>
    ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;",
  );
}

/** The locked brochure email. Subject is the street address. */
export function emailContent(send: BrochureSend) {
  const lines = [send.address];
  if (send.price) lines.push(send.price);
  lines.push(
    "",
    "Open the brochure:",
    send.url,
    "",
    `Presented by ${send.agent}`,
    "",
    "Sent with Foliostead because someone shared this brochure with you.",
  );
  const text = lines.join("\n");
  const price = send.price ? `<p>${escapeHtml(send.price)}</p>` : "";
  const html = `<!doctype html><html lang="en"><body><h1>${escapeHtml(send.address)}</h1>${price}<p>Open the brochure:<br><a href="${escapeHtml(send.url)}">${escapeHtml(send.url)}</a></p><p>Presented by ${escapeHtml(send.agent)}</p><p>Sent with Foliostead because someone shared this brochure with you.</p></body></html>`;
  return { subject: send.address, text, html };
}

/**
 * Save the share, then send the locked email.
 * Returns ok only after a row exists and the mail provider accepts it.
 * Reply-To is the book's agent.
 */
export async function saveAndSend(
  send: BrochureSend,
  kind: string,
  ipHash: string,
  io?: MailIo,
): Promise<MailResult> {
  const gate = mailIo(io);
  if (!gate) return { ok: false, error: "not_connected" };
  const { sql, deliver } = gate;
  let claimed = false;
  try {
    const books = await sql`
      select b.id, b.street_address, b.price, a.name as agent_name, a.email as agent_email
      from brochure b
      join agent a on a.id = b.agent_id
      where b.kind = ${kind}
    `;
    const book = books[0];
    if (!book) return { ok: false, error: "bad_request" };
    const address = textField(book, "street_address");
    const price = textField(book, "price");
    const agent = textField(book, "agent_name");
    const agentEmail = textField(book, "agent_email");
    const id = textField(book, "id");
    if (!id || !agentEmail || address !== send.address || price !== send.price || agent !== send.agent) {
      return { ok: false, error: "bad_request" };
    }
    const slot = await claimSlot(sql, ipHash);
    if (slot !== "ok") return { ok: false, error: slot };
    claimed = true;
    const saved = await sql`
      insert into share (brochure_id, to_email, page_url, street_address, price, agent_name, status)
      values (${id}::uuid, ${send.to}, ${send.url}, ${address}, ${price}, ${agent}, 'saved')
      returning id
    `;
    const shareId = textField(saved[0] || {}, "id");
    if (!shareId) {
      await releaseQuota(sql);
      return { ok: false, error: "not_sent" };
    }
    const mail = emailContent(send);
    const providerId = await deliver({
      to: send.to,
      replyTo: agentEmail,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
    if (!providerId) {
      await sql`update share set status = 'failed' where id = ${shareId}::uuid`;
      await releaseQuota(sql);
      return { ok: false, error: "not_sent" };
    }
    await sql`
      update share set status = 'sent', provider_message_id = ${providerId}
      where id = ${shareId}::uuid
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
