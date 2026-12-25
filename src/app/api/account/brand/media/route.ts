import { accountJson, accountUser } from "@/lib/account-route";
import { saveBrandMedia } from "@/lib/account";
import { blobConfigured } from "@/lib/blob";
import { getSql } from "@/lib/db";
import { allowedPhotoSrc } from "@/lib/editor-pages";
import { compressListingPhoto, photoFileError, storeListingPhoto, uploadBodyTooLarge } from "@/lib/photo-upload";

function readKind(value: unknown): "logo" | "headshot" | null {
  return value === "logo" || value === "headshot" ? value : null;
}

export async function POST(request: Request) {
  const gate = await accountUser();
  if (gate instanceof Response) return gate;
  if (!blobConfigured()) return accountJson({ ok: false, error: "not_connected" }, 503);
  const sql = getSql();
  if (!sql) return accountJson({ ok: false, error: "not_connected" }, 503);
  if (uploadBodyTooLarge(request)) return accountJson({ ok: false, error: "too_large" }, 400);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return accountJson({ ok: false, error: "bad_request" }, 400);
  }
  const kind = readKind(form.get("kind"));
  const file = form.get("file");
  if (!kind || !(file instanceof File)) return accountJson({ ok: false, error: "bad_request" }, 400);
  const fileError = photoFileError(file);
  if (fileError) return accountJson({ ok: false, error: fileError }, 400);

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const webp = await compressListingPhoto(bytes);
    const src = await storeListingPhoto(`brand/${gate.userId}/${kind}.webp`, webp);
    if (!allowedPhotoSrc(src)) return accountJson({ ok: false, error: "not_saved" }, 500);
    await saveBrandMedia(sql, gate.userId, kind, src);
    return accountJson({ ok: true, kind, src }, 200);
  } catch {
    return accountJson({ ok: false, error: "not_saved" }, 500);
  }
}
