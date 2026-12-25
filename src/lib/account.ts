import type { BrandColors } from "./demo/fixtures";
import { foliosteadColors } from "./demo/fixtures";
import { notifyPrefs } from "./demo/leads";
import type { Row, Sql } from "./db";
import { allowedPhotoSrc } from "./editor-pages";
import { oneEmail } from "./guard";

export const NOTIFY_IDS = notifyPrefs.map((row) => row.id);

export type NotifyPref = {
  id: (typeof notifyPrefs)[number]["id"];
  email: boolean;
  inApp: boolean;
};

export type AccountProfile = {
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  industry: string;
  timezone: string;
  customDomain: string;
  colors: BrandColors;
  logoSrc: string;
  headshotSrc: string;
  lockBrand: boolean;
  agentsEditContact: boolean;
  notify: NotifyPref[];
};

export type BrandWrite = {
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  colors: BrandColors;
  lockBrand: boolean;
  agentsEditContact: boolean;
};

export type SettingsWrite = {
  companyName: string;
  industry: string;
  timezone: string;
  customDomain: string;
  notify: NotifyPref[];
};

const HEX = /^#[0-9A-Fa-f]{6}$/;
const PHONE = /^[0-9+().\-\s]*$/;
const ZONE = /^[A-Za-z0-9_+\-\/]+$/;
const HOST =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function text(row: Row | undefined, key: string) {
  const value = row?.[key];
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

function flag(row: Row | undefined, key: string, fallback: boolean) {
  const value = row?.[key];
  if (typeof value === "boolean") return value;
  if (value === "t" || value === "true") return true;
  if (value === "f" || value === "false") return false;
  return fallback;
}

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const next = value.replace(/[\r\n]+/g, " ").trim();
  if (next.length > max) return null;
  return next;
}

function hex(value: unknown) {
  if (typeof value !== "string") return null;
  const next = value.trim();
  return HEX.test(next) ? next : null;
}

function phone(value: unknown) {
  const next = clip(value, 40);
  if (next == null) return null;
  if (!PHONE.test(next)) return null;
  return next;
}

function email(value: unknown) {
  if (value == null || value === "") return "";
  if (typeof value !== "string") return null;
  if (!value.trim()) return "";
  return oneEmail(value);
}

function timezone(value: unknown) {
  if (value == null || value === "") return "America/New_York";
  const next = clip(value, 64);
  if (next == null || !ZONE.test(next)) return null;
  return next;
}

function domain(value: unknown) {
  if (value == null || value === "") return "";
  const next = clip(value, 253);
  if (next == null) return null;
  if (!next) return "";
  if (next.includes("://") || next.includes("/") || next.includes(" ")) return null;
  return HOST.test(next) ? next.toLowerCase() : null;
}

function colors(value: unknown): BrandColors | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const paper = hex(row.paper);
  const ink = hex(row.ink);
  const accent = hex(row.accent);
  const muted = hex(row.muted);
  if (!paper || !ink || !accent || !muted) return null;
  return { paper, ink, accent, muted };
}

function bool(value: unknown) {
  return typeof value === "boolean" ? value : null;
}

export function defaultNotify(): NotifyPref[] {
  return notifyPrefs.map((row) => ({ id: row.id, email: row.email, inApp: row.inApp }));
}

export function readNotify(value: unknown): NotifyPref[] | null {
  const defaults = defaultNotify();
  if (value == null || value === "") return defaults;
  let parsed: unknown = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const row = parsed as Record<string, unknown>;
  const keys = Object.keys(row);
  if (keys.some((key) => !NOTIFY_IDS.includes(key as NotifyPref["id"]))) return null;
  return defaults.map((item) => {
    const entry = row[item.id];
    if (entry == null) return item;
    if (!entry || typeof entry !== "object") return item;
    const next = entry as Record<string, unknown>;
    return {
      id: item.id,
      email: typeof next.email === "boolean" ? next.email : item.email,
      inApp: typeof next.inApp === "boolean" ? next.inApp : item.inApp,
    };
  });
}

function notifyObject(prefs: NotifyPref[]) {
  return Object.fromEntries(prefs.map((row) => [row.id, { email: row.email, inApp: row.inApp }]));
}

export function readBrandWrite(body: unknown): BrandWrite | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const companyName = clip(row.companyName ?? row.company, 80);
  const contactName = clip(row.contactName ?? row.name, 80);
  const contactEmail = email(row.contactEmail ?? row.email ?? "");
  const contactPhone = phone(row.contactPhone ?? row.phone ?? "");
  const nextColors = colors(row.colors);
  const lockBrand = bool(row.lockBrand);
  const agentsEditContact = bool(row.agentsEditContact);
  if (
    companyName == null ||
    contactName == null ||
    contactEmail == null ||
    contactPhone == null ||
    !nextColors ||
    lockBrand == null ||
    agentsEditContact == null
  ) {
    return null;
  }
  return {
    companyName,
    contactName,
    contactEmail,
    contactPhone,
    colors: nextColors,
    lockBrand,
    agentsEditContact,
  };
}

export function readSettingsWrite(body: unknown): SettingsWrite | null {
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const companyName = clip(row.companyName ?? row.company, 80);
  const industry = clip(row.industry ?? "", 80);
  const zone = timezone(row.timezone ?? "");
  const customDomain = domain(row.customDomain ?? "");
  const notify = readNotify(row.notify ?? {});
  if (companyName == null || industry == null || zone == null || customDomain == null || !notify) {
    return null;
  }
  if (row.notify != null) {
    const raw = row.notify;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    for (const [key, entry] of Object.entries(raw as Record<string, unknown>)) {
      if (!NOTIFY_IDS.includes(key as NotifyPref["id"])) return null;
      if (!entry || typeof entry !== "object") return null;
      const next = entry as Record<string, unknown>;
      if (typeof next.email !== "boolean" || typeof next.inApp !== "boolean") return null;
    }
  }
  return { companyName, industry, timezone: zone, customDomain, notify };
}

function profileSrc(row: Row | undefined, key: string) {
  const src = text(row, key).trim();
  return src && allowedPhotoSrc(src) ? src : "";
}

function fromRow(row: Row | undefined): AccountProfile | null {
  if (!row) return null;
  const notify = readNotify(row.notify) ?? defaultNotify();
  return {
    companyName: text(row, "company_name"),
    contactName: text(row, "contact_name"),
    contactEmail: text(row, "contact_email"),
    contactPhone: text(row, "contact_phone"),
    industry: text(row, "industry"),
    timezone: text(row, "timezone") || "America/New_York",
    customDomain: text(row, "custom_domain"),
    colors: {
      paper: text(row, "color_paper") || foliosteadColors.paper,
      ink: text(row, "color_ink") || foliosteadColors.ink,
      accent: text(row, "color_accent") || foliosteadColors.accent,
      muted: text(row, "color_muted") || foliosteadColors.muted,
    },
    logoSrc: profileSrc(row, "logo_src"),
    headshotSrc: profileSrc(row, "headshot_src"),
    lockBrand: flag(row, "lock_brand", true),
    agentsEditContact: flag(row, "agents_edit_contact", true),
    notify,
  };
}

/** Profile for this Clerk user, or null when nothing is stored yet. */
export async function readAccountProfile(sql: Sql, clerkUserId: string): Promise<AccountProfile | null> {
  const rows = await sql`
    select company_name, contact_name, contact_email, contact_phone, industry, timezone, custom_domain,
           color_paper, color_ink, color_accent, color_muted, logo_src, headshot_src, lock_brand, agents_edit_contact, notify
    from account_profile
    where clerk_user_id = ${clerkUserId}
    limit 1
  `;
  return fromRow(rows[0]);
}

/** Keep company.name in sync for this owner only. Never touches clerk_user_id null rows. */
export async function syncCompanyName(sql: Sql, clerkUserId: string, name: string) {
  if (!clerkUserId) throw new Error("missing user");
  const existing = await sql`
    select id
    from company
    where clerk_user_id = ${clerkUserId}
    limit 1
  `;
  if (existing[0]) {
    await sql`
      update company
      set name = ${name}
      where clerk_user_id = ${clerkUserId}
    `;
    return;
  }
  await sql`
    insert into company (name, clerk_user_id)
    values (${name}, ${clerkUserId})
  `;
}

export async function saveBrand(sql: Sql, clerkUserId: string, input: BrandWrite) {
  if (!clerkUserId) throw new Error("missing user");
  await sql`
    insert into account_profile (
      clerk_user_id, company_name, contact_name, contact_email, contact_phone,
      color_paper, color_ink, color_accent, color_muted, lock_brand, agents_edit_contact, updated_at
    )
    values (
      ${clerkUserId}, ${input.companyName}, ${input.contactName}, ${input.contactEmail}, ${input.contactPhone},
      ${input.colors.paper}, ${input.colors.ink}, ${input.colors.accent}, ${input.colors.muted},
      ${input.lockBrand}, ${input.agentsEditContact}, now()
    )
    on conflict (clerk_user_id) do update set
      company_name = excluded.company_name,
      contact_name = excluded.contact_name,
      contact_email = excluded.contact_email,
      contact_phone = excluded.contact_phone,
      color_paper = excluded.color_paper,
      color_ink = excluded.color_ink,
      color_accent = excluded.color_accent,
      color_muted = excluded.color_muted,
      lock_brand = excluded.lock_brand,
      agents_edit_contact = excluded.agents_edit_contact,
      updated_at = now()
    where account_profile.clerk_user_id = ${clerkUserId}
  `;
  await syncCompanyName(sql, clerkUserId, input.companyName);
}

export async function saveBrandMedia(
  sql: Sql,
  clerkUserId: string,
  kind: "logo" | "headshot",
  src: string,
) {
  if (!clerkUserId) throw new Error("missing user");
  if (!allowedPhotoSrc(src)) throw new Error("bad_url");
  if (kind === "logo") {
    await sql`
      insert into account_profile (clerk_user_id, logo_src, updated_at)
      values (${clerkUserId}, ${src}, now())
      on conflict (clerk_user_id) do update set
        logo_src = excluded.logo_src,
        updated_at = now()
      where account_profile.clerk_user_id = ${clerkUserId}
    `;
    return;
  }
  await sql`
    insert into account_profile (clerk_user_id, headshot_src, updated_at)
    values (${clerkUserId}, ${src}, now())
    on conflict (clerk_user_id) do update set
      headshot_src = excluded.headshot_src,
      updated_at = now()
    where account_profile.clerk_user_id = ${clerkUserId}
  `;
}

export async function saveSettings(sql: Sql, clerkUserId: string, input: SettingsWrite) {
  if (!clerkUserId) throw new Error("missing user");
  const notify = JSON.stringify(notifyObject(input.notify));
  await sql`
    insert into account_profile (
      clerk_user_id, company_name, industry, timezone, custom_domain, notify, updated_at
    )
    values (
      ${clerkUserId}, ${input.companyName}, ${input.industry}, ${input.timezone}, ${input.customDomain},
      ${notify}::jsonb, now()
    )
    on conflict (clerk_user_id) do update set
      company_name = excluded.company_name,
      industry = excluded.industry,
      timezone = excluded.timezone,
      custom_domain = excluded.custom_domain,
      notify = excluded.notify,
      updated_at = now()
    where account_profile.clerk_user_id = ${clerkUserId}
  `;
  await syncCompanyName(sql, clerkUserId, input.companyName);
}
