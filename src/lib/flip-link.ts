import { createHmac, randomBytes, timingSafeEqual } from "crypto";

export const FLIP_KINDS = ["7r", "7r3d", "16ft", "hp", "a1a3d", "ls3d", "hastings"] as const;
export type FlipKind = (typeof FLIP_KINDS)[number];

/** Public samples a signed-out visitor may mint. Customer kinds stay off this list. */
export const SAMPLE_FLIP_KINDS = ["7r", "7r3d", "16ft", "hp", "a1a3d", "ls3d"] as const;
export type SampleFlipKind = (typeof SAMPLE_FLIP_KINDS)[number];

export const FLIP_FILES: Record<FlipKind, { file: string; base: string; pdfHref?: string }> = {
  "7r": { file: "content/flipbooks/7r.html", base: "/" },
  "7r3d": { file: "content/flipbooks/7r-3d.html", base: "/" },
  hp: { file: "content/flipbooks/hp.html", base: "/brochure-demo/out/" },
  "16ft": { file: "content/flipbooks/16ft.html", base: "/brochure-demo/out/" },
  a1a3d: { file: "content/flipbooks/a1a-3d.html", base: "/" },
  ls3d: { file: "content/flipbooks/lake-3d.html", base: "/" },
  hastings: {
    file: "content/flipbooks/hastings-land.html",
    base: "/",
    pdfHref: "/brochure-demo/out/1.25-Wooded-Acres.pdf",
  },
};

export function isFlipKind(value: unknown): value is FlipKind {
  return typeof value === "string" && (FLIP_KINDS as readonly string[]).includes(value);
}

export function isSampleFlipKind(value: unknown): value is SampleFlipKind {
  return typeof value === "string" && (SAMPLE_FLIP_KINDS as readonly string[]).includes(value);
}

export function isCustomerFlipKind(value: unknown): value is FlipKind {
  return isFlipKind(value) && !isSampleFlipKind(value);
}

function secret() {
  const value = process.env.FOLIOSTEAD_LINK_SECRET;
  if (!value || value.length < 32) {
    throw new Error("FOLIOSTEAD_LINK_SECRET is not set");
  }
  return value;
}

function sign(payload: Buffer) {
  return createHmac("sha256", secret()).update(payload).digest().subarray(0, 16);
}

function signedSlug(payload: Buffer) {
  return `${payload.toString("base64url")}~${sign(payload).toString("base64url")}`;
}

function readSignedPayload(slug: string) {
  const parts = slug.split("~");
  if (parts.length !== 2) return null;
  const payload = Buffer.from(parts[0], "base64url");
  const sig = Buffer.from(parts[1], "base64url");
  if (sig.length !== 16) return null;
  const expect = sign(payload);
  if (!timingSafeEqual(sig, expect)) return null;
  return payload;
}

/** 16 random bytes plus a signature. The next slug cannot be derived from this one. */
export function mintFlipLink(kind: FlipKind) {
  const payload = Buffer.concat([
    Buffer.from([1, FLIP_KINDS.indexOf(kind)]),
    randomBytes(16),
  ]);
  return signedSlug(payload);
}

export function readFlipLink(slug: string): FlipKind | null {
  const payload = readSignedPayload(slug);
  if (!payload || payload.length !== 18 || payload[0] !== 1) return null;
  return FLIP_KINDS[payload[1]] ?? null;
}

/** Version-2 slug for a self-serve book. The kind stays in the database, not in the slug. */
export function mintDraftFlipLink() {
  return signedSlug(Buffer.concat([Buffer.from([2]), randomBytes(16)]));
}

export function readDraftFlipLink(slug: string) {
  const payload = readSignedPayload(slug);
  return Boolean(payload && payload.length === 17 && payload[0] === 2);
}

const FAVICON = `<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">`;

export function withBase(html: string, base: string) {
  const tag = `<base href="${base}">`;
  let out = html.includes("<base ")
    ? html.replace(/<base href="[^"]*">/, tag)
    : html.replace("<head>", `<head>${tag}`);
  if (!out.includes('rel="icon"')) out = out.replace("<head>", `<head>${FAVICON}`);
  return out;
}

/** Public /b/ books that still say brochure.pdf get the file a visitor can download. */
export function withPublicPdf(html: string, pdfHref: string | undefined) {
  if (!pdfHref) return html;
  return html.replaceAll('href="brochure.pdf"', `href="${pdfHref}"`);
}
