import { randomBytes } from "node:crypto";
import { readAccountProfile } from "./account";
import type { Row, Sql } from "./db";
import { allowedPhotoSrc } from "./editor-pages";
import { safeHttpUrl } from "./safe-url";
import { listBrochures, type TenantBrochure } from "./tenant";

export type BrochurePlacement = {
  brochureId: string;
  visible: boolean;
  order: number;
};

export type CompanyPageSettings = {
  tagline: string;
  about: string;
  highlights: string[];
  website: string;
  accent: string;
  placements: BrochurePlacement[];
};

export type AgentPageSettings = {
  title: string;
  headline: string;
  bio: string;
  highlights: string[];
  instagram: string;
  linkedin: string;
  bannerSrc: string;
  placements: BrochurePlacement[];
};

export type PublicBrochureCard = {
  id: string;
  address: string;
  city: string;
  price: string;
  photo: string;
  href: string;
};

export type PublicCompanyPage = {
  slug: string;
  name: string;
  logoSrc: string;
  phone: string;
  email: string;
  website: string;
  tagline: string;
  about: string;
  highlights: string[];
  accent: string;
  brochures: PublicBrochureCard[];
};

export type PublicAgentPage = {
  companySlug: string;
  agentSlug: string;
  name: string;
  title: string;
  companyName: string;
  photoSrc: string;
  bannerSrc: string;
  phone: string;
  email: string;
  headline: string;
  bio: string;
  highlights: string[];
  instagram: string;
  linkedin: string;
  brochures: PublicBrochureCard[];
};

const SLUG = /^[a-z0-9][a-z0-9-]{5,62}$/;

function text(row: Row | undefined, key: string) {
  const value = row?.[key];
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

function jsonValue(value: unknown) {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  return value ?? null;
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function highlights(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => clip(item, 48)).filter(Boolean).slice(0, 6);
}

function placements(value: unknown): BrochurePlacement[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const brochureId = clip(row.brochureId, 80);
      if (!brochureId) return null;
      return {
        brochureId,
        visible: row.visible !== false,
        order: typeof row.order === "number" && Number.isFinite(row.order) ? row.order : index,
      };
    })
    .filter((item): item is BrochurePlacement => Boolean(item));
}

export function emptyCompanyPage(): CompanyPageSettings {
  return { tagline: "", about: "", highlights: [], website: "", accent: "#B08D4C", placements: [] };
}

export function emptyAgentPage(): AgentPageSettings {
  return {
    title: "",
    headline: "",
    bio: "",
    highlights: [],
    instagram: "",
    linkedin: "",
    bannerSrc: "",
    placements: [],
  };
}

export function readCompanyPageSettings(value: unknown): CompanyPageSettings {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const accent = clip(row.accent, 7);
  return {
    tagline: clip(row.tagline, 140),
    about: clip(row.about, 800),
    highlights: highlights(row.highlights),
    website: safeHttpUrl(row.website),
    accent: /^#[0-9A-Fa-f]{6}$/.test(accent) ? accent : "#B08D4C",
    placements: placements(row.placements),
  };
}

export function readAgentPageSettings(value: unknown): AgentPageSettings {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const banner = clip(row.bannerSrc, 400);
  return {
    title: clip(row.title, 80),
    headline: clip(row.headline, 140),
    bio: clip(row.bio, 800),
    highlights: highlights(row.highlights),
    instagram: safeHttpUrl(row.instagram),
    linkedin: safeHttpUrl(row.linkedin),
    bannerSrc: banner && allowedPhotoSrc(banner) ? banner : "",
    placements: placements(row.placements),
  };
}

export function isPublicSlug(value: string) {
  return SLUG.test(value);
}

export function mintPublicSlug() {
  return randomBytes(9).toString("hex");
}

function liveCards(books: TenantBrochure[], places: BrochurePlacement[]): PublicBrochureCard[] {
  const live = books.filter((book) => book.status === "live" && book.flipSlug);
  const byId = new Map(places.map((place) => [place.brochureId, place]));
  return live
    .filter((book) => byId.get(book.id)?.visible !== false)
    .sort((a, b) => (byId.get(a.id)?.order ?? 999) - (byId.get(b.id)?.order ?? 999))
    .map((book) => ({
      id: book.id,
      address: book.address,
      city: book.city,
      price: book.price,
      photo: book.photo,
      href: `/b/${encodeURIComponent(book.flipSlug!)}`,
    }));
}

async function pageColumnsReady(sql: Sql) {
  try {
    await sql`select company_page, agent_page from account_profile limit 0`;
    await sql`select public_slug from company limit 0`;
    return true;
  } catch {
    return false;
  }
}

export async function readOwnerPublicPages(sql: Sql, clerkUserId: string) {
  const profile = await readAccountProfile(sql, clerkUserId);
  const books = await listBrochures(sql, clerkUserId);
  const ready = await pageColumnsReady(sql);
  let companySlug = "";
  let agentSlug = "";
  let companyPage = emptyCompanyPage();
  let agentPage = emptyAgentPage();
  if (ready) {
    const companyRows = await sql`
      select public_slug from company where clerk_user_id = ${clerkUserId} limit 1
    `;
    companySlug = text(companyRows[0], "public_slug");
    const agentRows = await sql`
      select slug from agent where clerk_user_id = ${clerkUserId} limit 1
    `;
    agentSlug = text(agentRows[0], "slug");
    const profileRows = await sql`
      select company_page, agent_page from account_profile where clerk_user_id = ${clerkUserId} limit 1
    `;
    companyPage = readCompanyPageSettings(jsonValue(profileRows[0]?.company_page));
    agentPage = readAgentPageSettings(jsonValue(profileRows[0]?.agent_page));
  }
  return {
    ready,
    profile,
    books,
    companySlug,
    agentSlug,
    companyPage,
    agentPage,
    companyUrl: companySlug ? `/c/${companySlug}` : "",
    agentUrl: companySlug && agentSlug ? `/c/${companySlug}/${agentSlug}` : "",
  };
}

async function ensurePublicSlugs(sql: Sql, clerkUserId: string) {
  const companyRows = await sql`
    select id, public_slug from company where clerk_user_id = ${clerkUserId} limit 1
  `;
  let companyId = text(companyRows[0], "id");
  let companySlug = text(companyRows[0], "public_slug");
  if (!companyId) {
    const inserted = await sql`
      insert into company (name, clerk_user_id, public_slug)
      values ('Workspace', ${clerkUserId}, ${mintPublicSlug()})
      returning id, public_slug
    `;
    companyId = text(inserted[0], "id");
    companySlug = text(inserted[0], "public_slug");
  } else if (!companySlug) {
    companySlug = mintPublicSlug();
    await sql`
      update company set public_slug = ${companySlug}
      where clerk_user_id = ${clerkUserId} and (public_slug is null or public_slug = '')
    `;
  }
  const agentRows = await sql`
    select id, slug from agent where clerk_user_id = ${clerkUserId} limit 1
  `;
  let agentSlug = text(agentRows[0], "slug");
  if (!agentRows[0]) {
    agentSlug = mintPublicSlug();
    await sql`
      insert into agent (company_id, name, email, phone, slug, clerk_user_id)
      values (${companyId}, '', '', '', ${agentSlug}, ${clerkUserId})
    `;
  } else if (!isPublicSlug(agentSlug) || agentSlug.startsWith("owner-")) {
    agentSlug = mintPublicSlug();
    await sql`
      update agent set slug = ${agentSlug}
      where clerk_user_id = ${clerkUserId}
    `;
  }
  return { companySlug, agentSlug };
}

export async function saveCompanyPage(sql: Sql, clerkUserId: string, input: CompanyPageSettings) {
  if (!(await pageColumnsReady(sql))) throw new Error("not_migrated");
  const settings = readCompanyPageSettings(input);
  const slugs = await ensurePublicSlugs(sql, clerkUserId);
  const payload = JSON.stringify(settings);
  await sql`
    insert into account_profile (clerk_user_id, company_page, updated_at)
    values (${clerkUserId}, ${payload}::jsonb, now())
    on conflict (clerk_user_id) do update set
      company_page = excluded.company_page,
      updated_at = now()
    where account_profile.clerk_user_id = ${clerkUserId}
  `;
  return slugs;
}

export async function saveAgentPage(sql: Sql, clerkUserId: string, input: AgentPageSettings) {
  if (!(await pageColumnsReady(sql))) throw new Error("not_migrated");
  const settings = readAgentPageSettings(input);
  const slugs = await ensurePublicSlugs(sql, clerkUserId);
  const payload = JSON.stringify(settings);
  await sql`
    insert into account_profile (clerk_user_id, agent_page, updated_at)
    values (${clerkUserId}, ${payload}::jsonb, now())
    on conflict (clerk_user_id) do update set
      agent_page = excluded.agent_page,
      updated_at = now()
    where account_profile.clerk_user_id = ${clerkUserId}
  `;
  return slugs;
}

export async function readPublicCompany(sql: Sql, slug: string): Promise<PublicCompanyPage | null> {
  if (!isPublicSlug(slug) || !(await pageColumnsReady(sql))) return null;
  const rows = await sql`
    select c.clerk_user_id, c.name, c.public_slug, p.company_name, p.contact_phone, p.contact_email,
           p.logo_src, p.company_page, p.color_accent
    from company c
    left join account_profile p on p.clerk_user_id = c.clerk_user_id
    where c.public_slug = ${slug} and c.clerk_user_id is not null
    limit 1
  `;
  const owner = text(rows[0], "clerk_user_id");
  if (!owner) return null;
  const settings = readCompanyPageSettings(jsonValue(rows[0]?.company_page));
  const books = await listBrochures(sql, owner);
  const logo = text(rows[0], "logo_src");
  return {
    slug,
    name: text(rows[0], "company_name") || text(rows[0], "name") || "Company",
    logoSrc: logo && allowedPhotoSrc(logo) ? logo : "",
    phone: text(rows[0], "contact_phone"),
    email: text(rows[0], "contact_email"),
    website: settings.website,
    tagline: settings.tagline,
    about: settings.about,
    highlights: settings.highlights,
    accent: settings.accent || text(rows[0], "color_accent") || "#B08D4C",
    brochures: liveCards(books, settings.placements),
  };
}

export async function readPublicAgent(sql: Sql, companySlug: string, agentSlug: string): Promise<PublicAgentPage | null> {
  if (!isPublicSlug(companySlug) || !isPublicSlug(agentSlug) || !(await pageColumnsReady(sql))) return null;
  const rows = await sql`
    select c.clerk_user_id, c.name, c.public_slug, a.slug, a.name as agent_name, a.phone, a.email,
           p.company_name, p.contact_name, p.contact_phone, p.contact_email, p.headshot_src, p.agent_page
    from company c
    join agent a on a.company_id = c.id
    left join account_profile p on p.clerk_user_id = c.clerk_user_id
    where c.public_slug = ${companySlug}
      and a.slug = ${agentSlug}
      and c.clerk_user_id is not null
      and a.clerk_user_id = c.clerk_user_id
    limit 1
  `;
  const owner = text(rows[0], "clerk_user_id");
  if (!owner) return null;
  const settings = readAgentPageSettings(jsonValue(rows[0]?.agent_page));
  const books = await listBrochures(sql, owner);
  const photo = text(rows[0], "headshot_src");
  return {
    companySlug,
    agentSlug,
    name: text(rows[0], "contact_name") || text(rows[0], "agent_name") || "Agent",
    title: settings.title,
    companyName: text(rows[0], "company_name") || text(rows[0], "name"),
    photoSrc: photo && allowedPhotoSrc(photo) ? photo : "",
    bannerSrc: settings.bannerSrc,
    phone: text(rows[0], "contact_phone") || text(rows[0], "phone"),
    email: text(rows[0], "contact_email") || text(rows[0], "email"),
    headline: settings.headline,
    bio: settings.bio,
    highlights: settings.highlights,
    instagram: settings.instagram,
    linkedin: settings.linkedin,
    brochures: liveCards(books, settings.placements),
  };
}
