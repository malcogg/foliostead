import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";
import { FirecrawlTimeoutError, firecrawlConfigured, scrapeOwnedPage, FIRECRAWL_SCRAPE_TIMEOUT_MS } from "@/lib/firecrawl";
import { parseImportPage } from "@/lib/firecrawl-parse";
import {
  countRecentFirecrawlImports,
  finishFirecrawlImport,
  FIRECRAWL_HOURLY_CAP,
  startFirecrawlImport,
} from "@/lib/firecrawl-usage";
import { isBlockedSource, readHttpUrl } from "@/lib/source-blocklist";

const BLOCKED_COPY =
  "Zillow, Realtor.com, Redfin, and Homes.com cannot be imported. Upload photos or enter the details instead.";
const CAP_COPY = "You've imported 10 pages in the last hour. Wait a bit, or enter the details yourself.";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/\.$/, "").toLowerCase();
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return brochureJson({ ok: false, error: "bad_request" }, 400);
  }
  const row = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  if (row.rightsConfirmed !== true) {
    return brochureJson({ ok: false, error: "rights", message: "Confirm you have rights to the photos and facts." }, 400);
  }
  const sourceUrl = readHttpUrl(row.url);
  if (!sourceUrl) return brochureJson({ ok: false, error: "bad_url", message: "Paste a page link." }, 400);
  if (isBlockedSource(sourceUrl)) {
    return brochureJson({ ok: false, error: "blocked_host", message: BLOCKED_COPY }, 400);
  }
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  if (!firecrawlConfigured()) return brochureJson({ ok: false, error: "not_connected", message: "Import is not connected yet." }, 503);

  let logId = "";
  try {
    logId = await startFirecrawlImport(sql, gate.userId, hostOf(sourceUrl), sourceUrl);
    const recent = await countRecentFirecrawlImports(sql, gate.userId);
    if (recent > FIRECRAWL_HOURLY_CAP) {
      try {
        await finishFirecrawlImport(sql, logId, "failed", 0, "");
      } catch {
        // The 429 still stands if the log update fails.
      }
      return brochureJson({ ok: false, error: "rate_limited", message: CAP_COPY }, 429);
    }
  } catch {
    return brochureJson({ ok: false, error: "not_connected", message: "Import usage could not be checked." }, 503);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FIRECRAWL_SCRAPE_TIMEOUT_MS);
  try {
    const scrape = await scrapeOwnedPage(sourceUrl, controller.signal);
    try {
      await finishFirecrawlImport(sql, logId, "ok", scrape.creditsUsed, scrape.scrapeId);
    } catch {
      // Usage logging must not hide a successful scrape.
    }
    const review = parseImportPage({
      sourceUrl,
      markdown: scrape.markdown,
      html: scrape.html,
      images: scrape.images,
      metadata: scrape.metadata,
    });
    return brochureJson({ ok: true, review, creditsUsed: scrape.creditsUsed }, 200);
  } catch (error) {
    const timeout = error instanceof FirecrawlTimeoutError || controller.signal.aborted;
    try {
      await finishFirecrawlImport(sql, logId, timeout ? "timeout" : "failed", 0, "");
    } catch {
      // Keep the import error even if the log write fails.
    }
    if (timeout) {
      return brochureJson({ ok: false, error: "timeout", message: "That page took too long to read. Try again, or enter the details yourself." }, 504);
    }
    return brochureJson({ ok: false, error: "scrape_failed", message: "We couldn't import that link." }, 502);
  } finally {
    clearTimeout(timer);
  }
}
