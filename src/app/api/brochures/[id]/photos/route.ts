import { randomUUID } from "crypto";
import { isDraftId, patchOwnedDraft, readOwnedDraft } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { blobConfigured } from "@/lib/blob";
import { getSql } from "@/lib/db";
import {
  compressListingPhoto,
  MAX_PHOTOS,
  photoFileError,
  readPhotoChapter,
  storeListingPhoto,
  uploadBodyTooLarge,
} from "@/lib/photo-upload";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  const { id } = await context.params;
  if (!isDraftId(id)) return brochureJson({ ok: false, error: "not_found" }, 404);
  if (!blobConfigured()) return brochureJson({ ok: false, error: "not_connected" }, 503);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);

  let draft;
  try {
    draft = await readOwnedDraft(sql, id, gate.userId);
  } catch {
    return brochureJson({ ok: false, error: "not_found" }, 404);
  }
  if (!draft) return brochureJson({ ok: false, error: "not_found" }, 404);
  if (draft.photos.length >= MAX_PHOTOS) return brochureJson({ ok: false, error: "too_many" }, 400);
  if (uploadBodyTooLarge(request)) return brochureJson({ ok: false, error: "too_large" }, 400);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return brochureJson({ ok: false, error: "bad_request" }, 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return brochureJson({ ok: false, error: "bad_request" }, 400);
  const fileError = photoFileError(file);
  if (fileError) return brochureJson({ ok: false, error: fileError }, 400);

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const webp = await compressListingPhoto(bytes);
    const photoId = randomUUID();
    const src = await storeListingPhoto(`brochures/${gate.userId}/${id}/${photoId}.webp`, webp);
    const chapter = readPhotoChapter(form.get("chapter"));
    const name = chapter;
    const photos = [
      ...draft.photos,
      { id: photoId, name, chapter, cover: draft.photos.length === 0, src },
    ];
    const saved = await patchOwnedDraft(sql, id, gate.userId, { photos });
    if (!saved) return brochureJson({ ok: false, error: "not_found" }, 404);
    return brochureJson({ ok: true, photo: photos[photos.length - 1], draft: saved }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_saved" }, 500);
  }
}
