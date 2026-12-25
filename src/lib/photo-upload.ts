import { put } from "@vercel/blob";
import sharp from "sharp";
import { allowedPhotoSrc } from "./editor-pages";

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
export const MAX_UPLOAD_BODY_BYTES = MAX_UPLOAD_BYTES + 256 * 1024;
export const MAX_PHOTOS = 80;
export const MAX_INPUT_PIXELS = 40_000_000;
const MAX_EDGE = 2400;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function uploadBodyTooLarge(request: Request) {
  const length = Number(request.headers.get("content-length") ?? "");
  return Number.isFinite(length) && length > MAX_UPLOAD_BODY_BYTES;
}

export type PhotoUploadError = "bad_type" | "too_large" | "bad_image" | "too_many";

export function readPhotoChapter(value: unknown) {
  if (typeof value !== "string") return "Arrival";
  const chapter = value.replace(/[\r\n]+/g, " ").trim();
  if (!chapter || chapter.length > 80) return "Arrival";
  return chapter;
}

export function photoFileError(file: { type: string; size: number }): PhotoUploadError | null {
  if (!ALLOWED_TYPES.has(file.type)) return "bad_type";
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_UPLOAD_BYTES) return "too_large";
  return null;
}

function looksLikeImage(bytes: Buffer) {
  if (bytes.length < 12) return false;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

/** Re-encode to WebP so stored photos stay small enough for the Blob free tier. */
export async function compressListingPhoto(bytes: Buffer) {
  if (!looksLikeImage(bytes)) throw new Error("bad_image");
  const image = sharp(bytes, { failOn: "truncated", animated: false, limitInputPixels: MAX_INPUT_PIXELS }).rotate();
  const meta = await image.metadata();
  if (!meta.width || !meta.height) throw new Error("bad_image");
  return image
    .resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 80 })
    .toBuffer();
}

export async function storeListingPhoto(pathname: string, bytes: Buffer) {
  const blob = await put(pathname, bytes, {
    access: "public",
    addRandomSuffix: true,
    contentType: "image/webp",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  if (!allowedPhotoSrc(blob.url)) throw new Error("bad_url");
  return blob.url;
}
