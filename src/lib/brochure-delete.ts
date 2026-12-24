import { del } from "@vercel/blob";
import { blobConfigured } from "./blob";
import { isDraftId, readOwnedDraft, type BrochureDraft } from "./brochure-draft";
import type { Sql } from "./db";
import { allowedPhotoSrc } from "./editor-pages";

const BLOB_PHOTO_SRC = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[A-Za-z0-9._\/-]+$/;

/** Public Vercel Blob URLs only. Local `/assets/` listing photos stay on disk. */
export function isBlobPhotoUrl(src: string) {
  return Boolean(src) && allowedPhotoSrc(src) && BLOB_PHOTO_SRC.test(src);
}

export function blobPhotoUrls(draft: Pick<BrochureDraft, "photos" | "pages">) {
  const urls = new Set<string>();
  for (const photo of draft.photos) {
    if (photo.src && isBlobPhotoUrl(photo.src)) urls.add(photo.src);
  }
  for (const page of draft.pages) {
    for (const photo of page.photos) {
      if (photo.src && isBlobPhotoUrl(photo.src)) urls.add(photo.src);
    }
  }
  return [...urls];
}

async function deleteOwnedChildren(sql: Sql, brochureId: string) {
  await sql`delete from lead where brochure_id = ${brochureId}`;
  await sql`delete from share where brochure_id = ${brochureId}`;
  await sql`delete from view_event where brochure_id = ${brochureId}`;
  await sql`delete from addon_job where brochure_id = ${brochureId}`;
}

async function deleteBrochureBlobs(urls: string[]) {
  if (!urls.length || !blobConfigured()) return;
  for (const url of urls) {
    try {
      await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // A missing blob must not undo the database delete.
    }
  }
}

/** Delete one brochure owned by this Clerk user. Another owner's row stays. */
export async function deleteOwnedBrochure(sql: Sql, brochureId: string, clerkUserId: string) {
  if (!clerkUserId || !isDraftId(brochureId)) return false;
  const draft = await readOwnedDraft(sql, brochureId, clerkUserId);
  if (!draft) return false;
  const urls = blobPhotoUrls(draft);
  await deleteOwnedChildren(sql, brochureId);
  const rows = await sql`
    delete from brochure
    where id = ${brochureId} and clerk_user_id = ${clerkUserId}
    returning id
  `;
  if (!rows[0]) return false;
  await deleteBrochureBlobs(urls);
  return true;
}
