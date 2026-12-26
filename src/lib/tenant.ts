import { emptyBrand, emptyFacts, readBrand, readFacts, readPhotos } from "./brochure-draft";
import { formatCredits } from "./credits";
import type { Row, Sql } from "./db";
import { allowedPhotoSrc, pagesFromDraft, pagesFromStored } from "./editor-pages";
import { finishedBook } from "./finished-book";

export type TenantBrochure = {
  id: string;
  address: string;
  city: string;
  price: string;
  kind: string;
  status: "draft" | "live" | "archived";
  pages: number;
  photo: string;
  flipSlug: string | null;
};

export type TenantLead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  kind: string;
  showing: string;
  status: string;
  when: string;
  address: string;
};

export type TenantCompany = {
  name: string;
};

export type ViewEventKind = "view" | "share" | "pdf" | "chapter" | "feature";

export type TenantViewEvent = {
  id: string;
  brochureId: string;
  kind: ViewEventKind;
  chapter: string;
  feature: string;
  source: string;
  device: string;
  durationMs: number;
  createdAt: string;
};

export type JobStatus = "waiting" | "running" | "ready" | "reshoot" | "live";

export type TenantJob = {
  id: string;
  brochureId: string;
  space: string;
  step: string;
  status: JobStatus;
  notes: string;
  costCredits: number;
  when: string;
};

export type NoticePane = "leads" | "3d" | "billing" | "views";

export type TenantNotice = {
  key: string;
  pane: NoticePane;
  title: string;
  when: string;
  read: boolean;
};

export type AnalyticsSummary = {
  views: number;
  avgTime: string;
  readToEnd: string;
  sharesPdfs: number;
  days: { label: string; views: number }[];
  chapters: { name: string; pct: number }[];
  sources: { name: string; pct: number }[];
  devices: { name: string; pct: number }[];
  features: { name: string; pct: number }[];
};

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

function cardPhoto(src: string) {
  return src && allowedPhotoSrc(src) ? src : "";
}

/** Page count and cover for a signed-in brochure card. Finished books keep their own page images. */
export function brochureCardMedia(row: {
  id: string;
  streetAddress: string;
  city: string;
  price: string;
  pages: unknown;
  photos: unknown;
  facts: unknown;
  brand: unknown;
}) {
  const book = finishedBook(row.id);
  if (book) {
    return { pages: book.pages.length, photo: cardPhoto(book.pages[0] ?? "") };
  }
  const stored = pagesFromStored(jsonValue(row.pages));
  const photos = readPhotos(jsonValue(row.photos));
  const generated = stored.length
    ? stored
    : pagesFromDraft({
        id: row.id,
        streetAddress: row.streetAddress,
        city: row.city,
        price: row.price,
        kind: "",
        status: "draft",
        sourceKind: "",
        sourceUrl: "",
        rightsConfirmed: true,
        facts: readFacts(jsonValue(row.facts) ?? emptyFacts),
        photos,
        brand: readBrand(jsonValue(row.brand) ?? emptyBrand),
        style: {
          layout: "wide",
          format: "flipbook",
          design: "classic",
          pack: "classic",
          theater: true,
          links: true,
          wide: true,
          chapters: true,
          readingLight: true,
          dragTurn: true,
          photoMotion: true,
          matchingPdf: true,
        },
        pages: [],
      });
  const cover = photos.find((photo) => photo.cover && photo.src)?.src ?? photos.find((photo) => photo.src)?.src ?? "";
  const pagePhoto = generated[0]?.photos[0]?.src ?? generated.find((page) => page.photos[0]?.src)?.photos[0]?.src ?? "";
  return { pages: generated.length, photo: cardPhoto(cover || pagePhoto) };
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

/** Brochures owned by this Clerk user. Public sample rows have a null owner and stay out. */
export async function listBrochures(sql: Sql, clerkUserId: string): Promise<TenantBrochure[]> {
  const rows = await sql`
    select id, street_address, city, price, kind, status, pages, photos, facts, brand, flip_slug
    from brochure
    where clerk_user_id = ${clerkUserId}
    order by created_at desc
  `;
  return rows.map((row) => {
    const status = text(row, "status");
    const media = brochureCardMedia({
      id: text(row, "id"),
      streetAddress: text(row, "street_address"),
      city: text(row, "city"),
      price: text(row, "price"),
      pages: row.pages,
      photos: row.photos,
      facts: row.facts,
      brand: row.brand,
    });
    return {
      id: text(row, "id"),
      address: text(row, "street_address"),
      city: text(row, "city"),
      price: text(row, "price"),
      kind: text(row, "kind"),
      status: status === "live" || status === "archived" ? status : "draft",
      pages: media.pages,
      photo: media.photo,
      flipSlug: text(row, "flip_slug") || null,
    };
  });
}

/** Leads on brochures owned by this Clerk user. Never returns another owner's rows. */
export async function listLeads(sql: Sql, clerkUserId: string): Promise<TenantLead[]> {
  const rows = await sql`
    select l.id, l.kind, l.name, l.email, l.phone, l.showing, l.status, l.created_at, b.street_address
    from lead l
    join brochure b on b.id = l.brochure_id
    where b.clerk_user_id = ${clerkUserId}
    order by l.created_at desc
  `;
  return rows.map((row) => ({
    id: text(row, "id"),
    name: text(row, "name"),
    email: text(row, "email"),
    phone: text(row, "phone"),
    kind: text(row, "kind"),
    showing: text(row, "showing"),
    status: text(row, "status"),
    when: whenLabel(row.created_at),
    address: text(row, "street_address"),
  }));
}

/** Company row for this Clerk user, or null when the workspace is still blank. */
export async function readCompany(sql: Sql, clerkUserId: string): Promise<TenantCompany | null> {
  const rows = await sql`
    select name
    from company
    where clerk_user_id = ${clerkUserId}
    limit 1
  `;
  const name = text(rows[0], "name");
  return name ? { name } : null;
}

function asNumber(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asKind(value: string): ViewEventKind {
  if (value === "share" || value === "pdf" || value === "chapter" || value === "feature") return value;
  return "view";
}

function asJobStatus(value: string): JobStatus {
  if (value === "running" || value === "ready" || value === "reshoot" || value === "live") return value;
  return "waiting";
}

function iso(value: unknown) {
  const date = value instanceof Date ? value : new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

function durationLabel(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes === 0) return `${seconds} s`;
  return `${minutes} m ${seconds} s`;
}

function pct(part: number, whole: number) {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

function tally(rows: string[]) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = row.trim() || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const total = rows.length;
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, pct: pct(count, total) }));
}

/** View events owned by this Clerk user. Never returns another owner's rows. */
export async function listViewEvents(sql: Sql, clerkUserId: string): Promise<TenantViewEvent[]> {
  const rows = await sql`
    select id, brochure_id, kind, chapter, feature, source, device, duration_ms, created_at
    from view_event
    where clerk_user_id = ${clerkUserId}
    order by created_at desc
  `;
  return rows.map((row) => ({
    id: text(row, "id"),
    brochureId: text(row, "brochure_id"),
    kind: asKind(text(row, "kind")),
    chapter: text(row, "chapter"),
    feature: text(row, "feature"),
    source: text(row, "source"),
    device: text(row, "device"),
    durationMs: asNumber(row.duration_ms),
    createdAt: iso(row.created_at),
  }));
}

/** 3D jobs owned by this Clerk user. Never returns another owner's rows. */
export async function listAddonJobs(sql: Sql, clerkUserId: string): Promise<TenantJob[]> {
  const rows = await sql`
    select id, brochure_id, space, step, status, notes, cost_credits, updated_at
    from addon_job
    where clerk_user_id = ${clerkUserId}
    order by updated_at desc
  `;
  return rows.map((row) => ({
    id: text(row, "id"),
    brochureId: text(row, "brochure_id"),
    space: text(row, "space"),
    step: text(row, "step"),
    status: asJobStatus(text(row, "status")),
    notes: text(row, "notes"),
    costCredits: asNumber(row.cost_credits),
    when: whenLabel(row.updated_at),
  }));
}

/** Notice keys this Clerk user has marked read. */
export async function listNotificationReads(sql: Sql, clerkUserId: string): Promise<string[]> {
  const rows = await sql`
    select notice_key
    from notification_read
    where clerk_user_id = ${clerkUserId}
  `;
  return rows.map((row) => text(row, "notice_key")).filter(Boolean);
}

const NOTICE_KEY = /^[a-z0-9:_-]{1,120}$/i;

export function readNoticeKeys(body: unknown): string[] | null {
  if (!body || typeof body !== "object") return null;
  const keys = (body as { keys?: unknown }).keys;
  if (!Array.isArray(keys) || keys.length === 0 || keys.length > 100) return null;
  const out: string[] = [];
  for (const key of keys) {
    if (typeof key !== "string" || !NOTICE_KEY.test(key)) return null;
    if (!out.includes(key)) out.push(key);
  }
  return out;
}

/** Marks notices read for this Clerk user only. */
export async function markNotificationsRead(sql: Sql, clerkUserId: string, keys: string[]): Promise<void> {
  for (const noticeKey of keys) {
    await sql`
      insert into notification_read (clerk_user_id, notice_key)
      values (${clerkUserId}, ${noticeKey})
      on conflict (clerk_user_id, notice_key) do nothing
    `;
  }
}

export function summarizeAnalytics(events: TenantViewEvent[], brochureId?: string): AnalyticsSummary {
  const scoped = brochureId ? events.filter((event) => event.brochureId === brochureId) : events;
  const views = scoped.filter((event) => event.kind === "view");
  const sharesPdfs = scoped.filter((event) => event.kind === "share" || event.kind === "pdf").length;
  const avgMs = views.length === 0 ? 0 : views.reduce((sum, event) => sum + event.durationMs, 0) / views.length;
  const lastChapter = "Contact";
  const finished = scoped.filter((event) => event.kind === "chapter" && event.chapter === lastChapter).length;
  const dayCounts = new Map<string, number>();
  for (const event of views) {
    const day = event.createdAt.slice(0, 10) || "—";
    dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
  }
  const days = [...dayCounts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([label, count]) => ({ label, views: count }));
  const chapterNames = ["Cover", "Contents", "Arrival", "Residence", "Kitchen", "Primary", "Water", "Community", "Contact"];
  const chapters = chapterNames.map((name) => ({
    name,
    pct: pct(
      scoped.filter((event) => event.kind === "chapter" && event.chapter === name).length,
      views.length,
    ),
  }));
  return {
    views: views.length,
    avgTime: views.length === 0 ? "—" : durationLabel(avgMs),
    readToEnd: views.length === 0 ? "—" : `${pct(finished, views.length)}%`,
    sharesPdfs,
    days,
    chapters,
    sources: tally(views.map((event) => event.source)),
    devices: tally(views.map((event) => event.device)),
    features: tally(scoped.filter((event) => event.kind === "feature").map((event) => event.feature)),
  };
}

function agoLabel(value: unknown) {
  return whenLabel(value);
}

/** Notices built from this user's leads, jobs, credits, and views. */
export async function listNotices(sql: Sql, clerkUserId: string): Promise<TenantNotice[]> {
  const [leads, jobs, events, reads, ledger] = await Promise.all([
    listLeads(sql, clerkUserId),
    listAddonJobs(sql, clerkUserId),
    listViewEvents(sql, clerkUserId),
    listNotificationReads(sql, clerkUserId),
    sql`
      select stripe_session_id, credits, created_at
      from credit_ledger
      where clerk_user_id = ${clerkUserId}
      order by created_at desc
      limit 20
    `,
  ]);
  const read = new Set(reads);
  const notices: TenantNotice[] = [];
  for (const lead of leads) {
    notices.push({
      key: `lead:${lead.id}`,
      pane: "leads",
      title: `New request · ${lead.address || lead.name}`,
      when: lead.when,
      read: read.has(`lead:${lead.id}`),
    });
  }
  for (const job of jobs) {
    if (job.status === "ready" || job.status === "live") {
      notices.push({
        key: `job:${job.id}`,
        pane: "3d",
        title: `3D ready · ${job.space}`,
        when: job.when,
        read: read.has(`job:${job.id}`),
      });
    } else if (job.status === "reshoot") {
      notices.push({
        key: `job:${job.id}`,
        pane: "3d",
        title: `${job.space} needs a re-shoot`,
        when: job.when,
        read: read.has(`job:${job.id}`),
      });
    }
  }
  for (const row of ledger) {
    const id = text(row, "stripe_session_id");
    const credits = asNumber(row.credits);
    notices.push({
      key: `ledger:${id}`,
      pane: "billing",
      title: `+${formatCredits(credits).label}`,
      when: agoLabel(row.created_at),
      read: read.has(`ledger:${id}`),
    });
  }
  const views = events.filter((event) => event.kind === "view");
  if (views.length > 0) {
    const brochureId = views[0]?.brochureId ?? "all";
    notices.push({
      key: `views:${brochureId}`,
      pane: "views",
      title: `${views.length.toLocaleString("en-US")} views`,
      when: whenLabel(views[0]?.createdAt),
      read: read.has(`views:${brochureId}`),
    });
  }
  return notices;
}
