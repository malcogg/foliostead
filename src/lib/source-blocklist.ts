const BLOCKED_HOSTS = ["zillow.com", "realtor.com", "redfin.com", "homes.com"] as const;

function hostOf(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    return url.hostname.replace(/\.$/, "").toLowerCase();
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

export function readHttpUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2000) return null;
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}
