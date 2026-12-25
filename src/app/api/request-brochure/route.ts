import { getSql } from "@/lib/db";
import { clientIp, hashIp, honeypotFilled } from "@/lib/guard";
import { claimSlot } from "@/lib/outbound";

const CATEGORIES = [
  "Real estate and builders",
  "Products and catalogs",
  "Studios and agencies",
  "Hospitality",
  "Events",
  "Local businesses",
  "Something else",
];

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function esc(value: string) {
  return value.replace(/[&<>"]/g, (ch) => {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    return "&quot;";
  });
}

function json(body: { ok: boolean; error?: string }, status: number) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  if (honeypotFilled(body)) return json({ ok: false, error: "invalid" }, 400);
  const raw = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const name = text(raw.name, 80);
  const contact = text(raw.contact, 120);
  const url = text(raw.url, 300);
  const category = text(raw.category, 80);
  const notes = text(raw.notes, 2000);
  const file = text(raw.file, 300);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const phone = (contact.match(/\d/g) || []).length >= 7;
  const safeLink = (value: string) => value === "" || !/^\s*javascript:/i.test(value);
  if (
    !name ||
    (!email && !phone) ||
    !CATEGORIES.includes(category) ||
    !safeLink(url) ||
    !safeLink(file)
  ) {
    return json({ ok: false, error: "invalid" }, 400);
  }

  const sql = getSql();
  const key = process.env.RESEND_API_KEY;
  if (!sql || !key) return json({ ok: false, error: "not_connected" }, 503);
  const slot = await claimSlot(sql, hashIp(clientIp(request)));
  if (slot === "rate_limit" || slot === "daily_limit") return json({ ok: false, error: slot }, 429);

  const lines = [
    ["Name", name],
    ["Email or phone", contact],
    ["URL", url || "—"],
    ["Category", category],
    ["Notes", notes || "—"],
    ["Logo or file", file || "—"],
  ];
  const html = `<p>A brochure request came in from /all.</p><table>${lines
    .map(
      ([label, value]) =>
        `<tr><td><b>${esc(label)}</b></td><td>${esc(value).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>`;

  let sent = false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        "idempotency-key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        from: process.env.BROCHURE_REQUEST_FROM || "Foliostead <onboarding@resend.dev>",
        to: [process.env.BROCHURE_REQUEST_TO || "michaelmsi26cc@outlook.com"],
        reply_to: email ? contact : undefined,
        subject: `Brochure request from ${name}`,
        html,
      }),
    });
    sent = res.ok;
    if (!res.ok) console.info("brochure request rejected", res.status);
  } catch {
    sent = false;
  }
  if (!sent) return json({ ok: false, error: "not_sent" }, 502);
  return json({ ok: true }, 200);
}
