import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { allowedPhotoSrc } from "./editor-pages";

const LOCAL_PAGE =
  /^\/(?:assets\/listings\/[a-z0-9-]+\/[a-z0-9._-]+\.webp|brochure-demo\/out\/web\/[a-z0-9-]+\/p[0-9]{1,2}\.jpg)$/;
const MAX_REMOTE_BYTES = 8 * 1024 * 1024;

export function allowedOgPageSrc(src: string) {
  if (!src || src.includes("..") || src.includes("@") || src.includes("\\") || src.includes("?") || src.includes("#")) {
    return false;
  }
  return LOCAL_PAGE.test(src) || allowedPhotoSrc(src);
}

async function pngDataUri(bytes: Buffer) {
  const png = await sharp(bytes, { failOn: "truncated", animated: false })
    .rotate()
    .resize({ width: 900, height: 1100, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function readLocalPage(src: string) {
  const file = path.join(process.cwd(), "public", src.replace(/^\//, ""));
  return readFile(file);
}

async function readRemotePage(src: string) {
  const response = await fetch(src, { redirect: "error" });
  if (!response.ok) throw new Error("bad_image");
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_REMOTE_BYTES) throw new Error("bad_image");
  return bytes;
}

/** Convert a book page to a PNG data URI. Remote URLs must pass the photo allowlist. */
export async function ogPageDataUri(src: string) {
  if (!src || !allowedOgPageSrc(src)) return "";
  try {
    const bytes = src.startsWith("https://")
      ? allowedPhotoSrc(src)
        ? await readRemotePage(src)
        : null
      : await readLocalPage(src);
    if (!bytes) return "";
    return await pngDataUri(bytes);
  } catch {
    return "";
  }
}

export async function ogBrandMarkDataUri() {
  try {
    const svg = await readFile(path.join(process.cwd(), "public/assets/favicon.svg"));
    const png = await sharp(svg).resize(48, 48).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return "";
  }
}

export async function ogFontData(file: string) {
  const bytes = await readFile(path.join(process.cwd(), "src/fonts/og", file));
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}
