const BLOCKED_HOSTS = ["zillow.com", "realtor.com", "redfin.com", "homes.com"] as const;

const STRICT_DOMAIN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}\.?(?::\d{2,5})?(?:[/?#][^\s]*)?$/i;

function hostOf(value: string) {
  const parsed = readHttpUrl(value);
  if (!parsed) return "";
  try {
    return new URL(parsed).hostname.replace(/\.$/, "").toLowerCase();
  } catch {
    return "";
  }
}

/** True when the URL is Zillow, Realtor.com, Redfin, Homes.com, or a subdomain of those. */
export function isBlockedSource(value: string) {
  const host = hostOf(value);
  if (!host) return false;
  return BLOCKED_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
}

/**
 * A listing link is one whitespace-free token: http(s) URL, or a strict domain.tld.
 * Decimals such as 3.5 and abbreviations such as ft. stay ordinary prompt text.
 */
export function readHttpUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2000 || /\s/.test(trimmed)) return null;
  const withScheme = /^https?:\/\//i.test(trimmed);
  if (!withScheme && !STRICT_DOMAIN.test(trimmed)) return null;
  try {
    const url = new URL(withScheme ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}
