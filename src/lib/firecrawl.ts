const SCRAPE_URL = "https://api.firecrawl.dev/v2/scrape";
const CREDIT_URL = "https://api.firecrawl.dev/v2/team/credit-usage";
export const FIRECRAWL_SCRAPE_TIMEOUT_MS = 25_000;
export const FIRECRAWL_CREDIT_TIMEOUT_MS = 5_000;
export const FIRECRAWL_PAYG_USD = 0.002;

export type FirecrawlScrape = {
  markdown: string;
  html: string;
  images: string[];
  metadata: Record<string, unknown>;
  creditsUsed: number;
  scrapeId: string;
  statusCode: number;
};

export type FirecrawlCreditUsage = {
  remainingCredits: number;
  planCredits: number;
};

export function firecrawlConfigured() {
  return Boolean(process.env.FIRECRAWL_API_KEY);
}

function apiKey() {
  return process.env.FIRECRAWL_API_KEY ?? "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function creditsFrom(metadata: Record<string, unknown>) {
  const used = asNumber(metadata.creditsUsed);
  if (used != null && used >= 0) return Math.round(used);
  return 1;
}

export class FirecrawlTimeoutError extends Error {
  constructor() {
    super("timeout");
    this.name = "FirecrawlTimeoutError";
  }
}

/** Basic 1-credit scrape. Never requests the 5-credit JSON extract. */
export async function scrapeOwnedPage(url: string, signal: AbortSignal): Promise<FirecrawlScrape> {
  const key = apiKey();
  if (!key) throw new Error("not_connected");
  let response: Response;
  try {
    response = await fetch(SCRAPE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        url,
        formats: ["markdown", "html", "images"],
        onlyMainContent: true,
      }),
      signal,
      cache: "no-store",
    });
  } catch (error) {
    if (signal.aborted || (error instanceof Error && error.name === "AbortError")) {
      throw new FirecrawlTimeoutError();
    }
    throw new Error("scrape_failed");
  }
  const body = asRecord(await response.json().catch(() => ({})));
  if (!response.ok || body.success === false) throw new Error("scrape_failed");
  const data = asRecord(body.data);
  const metadata = asRecord(data.metadata);
  const images = Array.isArray(data.images) ? data.images.filter((item): item is string => typeof item === "string") : [];
  return {
    markdown: asString(data.markdown),
    html: asString(data.html),
    images,
    metadata,
    creditsUsed: creditsFrom(metadata),
    scrapeId: asString(metadata.scrapeId),
    statusCode: asNumber(metadata.statusCode) ?? response.status,
  };
}

export async function readFirecrawlCredits(): Promise<FirecrawlCreditUsage | null> {
  const key = apiKey();
  if (!key) return null;
  try {
    const response = await fetch(CREDIT_URL, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(FIRECRAWL_CREDIT_TIMEOUT_MS),
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    const body = asRecord(await response.json().catch(() => ({})));
    const data = asRecord(body.data);
    const remainingCredits = asNumber(data.remainingCredits);
    const planCredits = asNumber(data.planCredits);
    if (remainingCredits == null || planCredits == null) return null;
    return { remainingCredits, planCredits };
  } catch {
    return null;
  }
}
