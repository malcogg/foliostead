import { oneEmail } from "./guard";
import type { Sql } from "./db";

export const SITE_LEAD_HOURLY_CAP = 5;

const KINDS = new Set(["demo", "waitlist"]);
const ROLES = new Set(["Real estate agent", "Tiny home builder", "Dealer", "Brokerage"]);
const TIMES = new Set(["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM", "Flexible"]);

export type SiteLeadKind = "demo" | "waitlist";

export type SiteLeadInput = {
  kind: SiteLeadKind;
  email: string;
  name: string;
  phone: string;
  role: string;
  preferredDate: string;
  preferredTime: string;
  sourcePath: string;
};

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\u0000]+/g, " ").trim().slice(0, max);
}

function validDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split("-").map((part) => Number(part));
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function readPath(value: unknown) {
  const path = clean(value, 200);
  if (!path) return "/";
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("://")) return "";
  return path;
}

export function readSiteLead(body: unknown): SiteLeadInput | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const kind = clean(row.kind, 20);
  if (!KINDS.has(kind)) return null;
  const email = oneEmail(row.email);
  if (!email) return null;
  const name = clean(row.name, 80);
  const phone = clean(row.phone, 40);
  const role = clean(row.role, 40);
  const preferredDate = clean(row.preferredDate, 10);
  const preferredTime = clean(row.preferredTime, 20);
  const sourcePath = readPath(row.sourcePath);
  if (!sourcePath) return null;
  if (role && !ROLES.has(role)) return null;
  if (!validDate(preferredDate)) return null;
  if (preferredTime && !TIMES.has(preferredTime)) return null;
  if (kind === "demo") {
    const digits = phone.match(/\d/g) || [];
    if (!name || digits.length < 7) return null;
  }
  return {
    kind: kind as SiteLeadKind,
    email,
    name,
    phone,
    role,
    preferredDate,
    preferredTime,
    sourcePath,
  };
}

function asInt(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string" && value.trim()) {
    const next = Number(value);
    return Number.isFinite(next) ? Math.round(next) : 0;
  }
  return 0;
}

export async function countRecentSiteLeads(sql: Sql, ipHash: string) {
  const rows = await sql`
    select count(*)::int as n
    from site_lead
    where ip_hash = ${ipHash}
      and created_at > now() - interval '1 hour'
  `;
  return asInt(rows[0]?.n);
}

export async function insertSiteLead(sql: Sql, lead: SiteLeadInput, ipHash: string) {
  await sql`
    insert into site_lead (
      kind, name, email, phone, role, preferred_date, preferred_time, source_path, ip_hash
    ) values (
      ${lead.kind},
      ${lead.name || null},
      ${lead.email},
      ${lead.phone || null},
      ${lead.role || null},
      ${lead.preferredDate || null},
      ${lead.preferredTime || null},
      ${lead.sourcePath},
      ${ipHash}
    )
  `;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) =>
    ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;",
  );
}

export function siteLeadMail(lead: SiteLeadInput) {
  const title = lead.kind === "demo" ? "Demo request" : "Waitlist signup";
  const details = [
    `Email: ${lead.email}`,
    lead.name ? `Name: ${lead.name}` : "",
    lead.phone ? `Phone: ${lead.phone}` : "",
    lead.role ? `Role: ${lead.role}` : "",
    lead.preferredDate ? `Date: ${lead.preferredDate}` : "",
    lead.preferredTime ? `Time: ${lead.preferredTime}` : "",
    `Page: ${lead.sourcePath}`,
  ].filter(Boolean);
  const text = [title, "", ...details].join("\n");
  const html = `<!doctype html><html lang="en"><body><h1>${escapeHtml(title)}</h1><p>${details
    .map((line) => escapeHtml(line))
    .join("<br>")}</p></body></html>`;
  return { subject: `${title} from ${lead.sourcePath}`, text, html };
}
