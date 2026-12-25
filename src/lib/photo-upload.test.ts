import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { allowedPhotoSrc } from "./editor-pages";
import { compressListingPhoto, photoFileError, readPhotoChapter, uploadBodyTooLarge } from "./photo-upload";

describe("photo src allowlist", () => {
  it("accepts listing webp paths and public Blob URLs", () => {
    expect(allowedPhotoSrc("/assets/listings/hastings-o6449907/page-01.webp")).toBe(true);
    expect(allowedPhotoSrc("https://abc123.public.blob.vercel-storage.com/brochures/user/book/photo.webp")).toBe(true);
  });

  it("rejects other hosts, credentials, parent paths, and query strings", () => {
    expect(allowedPhotoSrc("https://evil.example/photo.webp")).toBe(false);
    expect(allowedPhotoSrc("https://abc123.private.blob.vercel-storage.com/photo.webp")).toBe(false);
    expect(allowedPhotoSrc("https://user:pass@abc123.public.blob.vercel-storage.com/photo.webp")).toBe(false);
    expect(allowedPhotoSrc("https://abc123.public.blob.vercel-storage.com/../secret.webp")).toBe(false);
    expect(allowedPhotoSrc("https://abc123.public.blob.vercel-storage.com/photo.webp?download=1")).toBe(false);
    expect(allowedPhotoSrc("/assets/listings/hastings-o6449907/page-01.jpg")).toBe(false);
  });
});

describe("photo upload checks", () => {
  it("accepts jpeg png and webp under the size cap", () => {
    expect(photoFileError({ type: "image/jpeg", size: 1200 })).toBeNull();
    expect(photoFileError({ type: "image/gif", size: 1200 })).toBe("bad_type");
    expect(photoFileError({ type: "image/png", size: 13 * 1024 * 1024 })).toBe("too_large");
  });

  it("rejects a huge content-length before the body is read", () => {
    expect(uploadBodyTooLarge(new Request("http://localhost/upload", { headers: { "content-length": "20000000" } }))).toBe(true);
    expect(uploadBodyTooLarge(new Request("http://localhost/upload", { headers: { "content-length": "1200" } }))).toBe(false);
  });

  it("falls back to Arrival when the chapter is empty", () => {
    expect(readPhotoChapter("")).toBe("Arrival");
    expect(readPhotoChapter("Kitchen and den")).toBe("Kitchen and den");
  });

  it("re-encodes a real image to webp", async () => {
    const input = await sharp({
      create: { width: 32, height: 24, channels: 3, background: { r: 20, g: 40, b: 60 } },
    })
      .jpeg()
      .toBuffer();
    const out = await compressListingPhoto(input);
    const meta = await sharp(out).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.width).toBe(32);
  });
});
