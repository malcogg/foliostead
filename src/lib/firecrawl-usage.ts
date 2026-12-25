import type { Sql } from "./db";

export const FIRECRAWL_HOURLY_CAP = 10;

export type FirecrawlImportStatus = "started" | "ok" | "failed" | "timeout";

function asInt(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string" && value.trim()) {
    const next = Number(value);
    return Number.isFinite(next) ? Math.round(next) : 0;
  }
  return 0;
}

export async function countRecentFirecrawlImports(sql: Sql, clerkUserId: string) {
  const rows = await sql`
    select count(*)::int as n
    from firecrawl_import
    where clerk_user_id = ${clerkUserId}
      and created_at > now() - interval '1 hour'
  `;
  return asInt(rows[0]?.n);
}

export async function startFirecrawlImport(
  sql: Sql,
  clerkUserId: string,
  urlHost: string,
  sourceUrl: string,
) {
  const rows = await sql`
    insert into firecrawl_import (clerk_user_id, url_host, source_url, credits_used, status)
    values (${clerkUserId}, ${urlHost}, ${sourceUrl}, 0, 'started')
    returning id
  `;
  const id = rows[0]?.id;
  return typeof id === "string" ? id : "";
}

export async function finishFirecrawlImport(
  sql: Sql,
  id: string,
  status: Exclude<FirecrawlImportStatus, "started">,
  creditsUsed: number,
  scrapeId: string,
) {
  if (!id) return;
  await sql`
    update firecrawl_import
    set status = ${status},
        credits_used = ${creditsUsed},
        scrape_id = ${scrapeId || null}
    where id = ${id}::uuid
  `;
}

export async function sumFirecrawlCredits(sql: Sql, clerkUserId: string) {
  const rows = await sql`
    select coalesce(sum(credits_used), 0)::int as n
    from firecrawl_import
    where clerk_user_id = ${clerkUserId}
      and status = 'ok'
  `;
  return asInt(rows[0]?.n);
}
