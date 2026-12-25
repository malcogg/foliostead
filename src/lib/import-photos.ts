import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { randomUUID } from "node:crypto";
import { compressListingPhoto, MAX_UPLOAD_BYTES, storeListingPhoto } from "./photo-upload";
import type { DraftPhoto } from "./brochure-draft";

const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 12_000;

export type PhotoDownloadDeps = {
  fetchImpl?: typeof fetch;
  lookupImpl?: typeof lookup;
};

function ipv4Private(ip: string) {
  const parts = ip.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part))) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function mappedIpv4(ip: string) {
  const value = ip.toLowerCase();
  const dotted = value.match(/^(?:(?:0:){5}|::)ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (dotted?.[1]) return dotted[1];
  const hex = value.match(/^(?:(?:0:){5}|::)ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (!hex?.[1] || !hex[2]) return null;
  const hi = Number.parseInt(hex[1], 16);
  const lo = Number.parseInt(hex[2], 16);
  return `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
}

function ipv6Private(ip: string) {
  const value = ip.toLowerCase();
  if (value === "::1" || value === "::") return true;
  const mapped = mappedIpv4(value);
  if (mapped) return ipv4Private(mapped);
  const first = value.split(":")[0] ?? "";
  if (/^[0-9a-f]{1,4}$/.test(first)) {
    const head = Number.parseInt(first, 16);
    if (head >= 0xfe80 && head <= 0xfebf) return true;
    if (head >= 0xfc00 && head <= 0xfdff) return true;
  }
  return value.startsWith("fc") || value.startsWith("fd");
}

export function isPrivateAddress(ip: string) {
  const version = isIP(ip);
  if (version === 4) return ipv4Private(ip);
  if (version === 6) return ipv6Private(ip);
  return true;
}

export async function assertPublicHttpsUrl(raw: string, lookupImpl: typeof lookup = lookup) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.replace(/\.$/, "").toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return null;
  if (isIP(host) && isPrivateAddress(host)) return null;
  try {
    const resolved = await lookupImpl(host, { all: true });
    if (!resolved.length || resolved.some((entry) => isPrivateAddress(entry.address))) return null;
  } catch {
    return null;
  }
  return url;
}

async function readLimited(response: Response) {
  const length = Number(response.headers.get("content-length") ?? "");
  if (Number.isFinite(length) && length > MAX_UPLOAD_BYTES) return null;
  const reader = response.body?.getReader();
  if (!reader) {
    const bytes = Buffer.from(await response.arrayBuffer());
    return bytes.length > MAX_UPLOAD_BYTES ? null : bytes;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_UPLOAD_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}

export async function downloadPublicImage(raw: string, deps: PhotoDownloadDeps = {}) {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const lookupImpl = deps.lookupImpl ?? lookup;
  let current = raw;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const url = await assertPublicHttpsUrl(current, lookupImpl);
    if (!url) return null;
    let response: Response;
    try {
      response = await fetchImpl(url, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { Accept: "image/jpeg,image/png,image/webp,image/*" },
      });
    } catch {
      return null;
    }
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === MAX_REDIRECTS) return null;
      try {
        current = new URL(location, url).toString();
      } catch {
        return null;
      }
      continue;
    }
    if (!response.ok) return null;
    const bytes = await readLimited(response);
    if (!bytes?.length) return null;
    return bytes;
  }
  return null;
}

export async function storeImportedPhotos(input: {
  userId: string;
  draftId: string;
  urls: string[];
  deps?: PhotoDownloadDeps;
}) {
  const photos: DraftPhoto[] = [];
  let skippedPhotos = 0;
  for (const url of input.urls.slice(0, 24)) {
    try {
      const bytes = await downloadPublicImage(url, input.deps);
      if (!bytes) {
        skippedPhotos += 1;
        continue;
      }
      const webp = await compressListingPhoto(bytes);
      const photoId = randomUUID();
      const src = await storeListingPhoto(`brochures/${input.userId}/${input.draftId}/${photoId}.webp`, webp);
      photos.push({
        id: photoId,
        name: photos.length === 0 ? "Cover" : `Photo ${photos.length + 1}`,
        chapter: photos.length === 0 ? "Arrival / Cover" : "Gallery",
        cover: photos.length === 0,
        src,
      });
    } catch {
      skippedPhotos += 1;
    }
  }
  return { photos, skippedPhotos };
}
