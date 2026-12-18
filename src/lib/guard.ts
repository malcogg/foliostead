import { createHash } from "node:crypto";

const EMAIL =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

/** One address. A comma, semicolon, or space is a second recipient. */
export function oneEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim();
  if (email.length > 254 || !EMAIL.test(email)) return null;
  if (/[,;\s]/.test(email)) return null;
  return email;
}

export function honeypotFilled(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const value = (body as Record<string, unknown>).company;
  if (value == null) return false;
  if (typeof value === "string") return value.trim() !== "";
  return true;
}

export function requestHost(request: Request): string {
  const raw = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  return raw.split(",")[0]?.trim() || "";
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first.slice(0, 80);
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 80);
  return "unknown";
}

/** SHA-256 of the address. The raw address is not stored. */
export function hashIp(ip: string): string {
  const pepper = process.env.FOLIOSTEAD_LINK_SECRET || "foliostead-ip";
  return createHash("sha256").update(`${pepper}\n${ip}`).digest("hex");
}
