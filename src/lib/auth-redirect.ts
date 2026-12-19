const FALLBACK = "/app/brochures";

function firstValue(raw: string | string[] | undefined): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

function isAuthPath(pathname: string) {
  return (
    pathname === "/sign-in" ||
    pathname.startsWith("/sign-in/") ||
    pathname === "/sign-up" ||
    pathname.startsWith("/sign-up/")
  );
}

function safePath(path: string): string | null {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("://")) {
    return null;
  }
  const pathname = path.split("?")[0]?.split("#")[0] ?? path;
  if (isAuthPath(pathname)) return null;
  return path;
}

/** Keep a post-auth return on this site. Anything else lands on the brochure list. */
export function safeAuthRedirect(raw: string | string[] | undefined, origin?: string): string {
  const value = firstValue(raw)?.trim();
  if (!value) return FALLBACK;
  const relative = safePath(value);
  if (relative) return relative;
  if (!origin) return FALLBACK;
  try {
    const url = new URL(value);
    if (url.origin !== origin) return FALLBACK;
    return safePath(`${url.pathname}${url.search}${url.hash}`) ?? FALLBACK;
  } catch {
    return FALLBACK;
  }
}

export function requestOrigin(headerList: Headers): string | undefined {
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  if (!host) return undefined;
  const proto = headerList.get("x-forwarded-proto") || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}
