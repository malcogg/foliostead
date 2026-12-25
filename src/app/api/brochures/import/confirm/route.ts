import { readAccountProfile } from "@/lib/account";
import { brandFromProfileOrEmpty } from "@/lib/brochure-brand";
import { createOwnedDraft, patchOwnedDraft, readDraftCreate, readFacts } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { blobConfigured } from "@/lib/blob";
import { getSql } from "@/lib/db";
import { storeImportedPhotos } from "@/lib/import-photos";
import { isBlockedSource, readHttpUrl } from "@/lib/source-blocklist";

function photoUrls(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.startsWith("https://")).slice(0, 24);
}

export async function POST(request: Request) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return brochureJson({ ok: false, error: "bad_request" }, 400);
  }
  const row = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const sourceUrl = readHttpUrl(row.sourceUrl);
  if (!sourceUrl || isBlockedSource(sourceUrl)) {
    return brochureJson({ ok: false, error: "blocked_host" }, 400);
  }
  const input = readDraftCreate({
    sourceKind: "link",
    sourceUrl,
    streetAddress: row.streetAddress ?? "",
    city: row.city ?? "",
    price: row.price ?? "",
    rightsConfirmed: row.rightsConfirmed === true,
    facts: readFacts(row.facts),
  });
  if (!input) return brochureJson({ ok: false, error: "bad_request" }, 400);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);

  try {
    const profile = await readAccountProfile(sql, gate.userId);
    const brand = brandFromProfileOrEmpty(profile);
    const draft = await createOwnedDraft(sql, gate.userId, input, brand);
    const urls = photoUrls(row.photoUrls);
    if (!urls.length) return brochureJson({ ok: true, id: draft.id, draft, skippedPhotos: 0 }, 200);
    if (!blobConfigured()) {
      return brochureJson({ ok: true, id: draft.id, draft, skippedPhotos: urls.length }, 200);
    }
    const stored = await storeImportedPhotos({ userId: gate.userId, draftId: draft.id, urls });
    const saved = stored.photos.length ? await patchOwnedDraft(sql, draft.id, gate.userId, { photos: stored.photos }) : draft;
    return brochureJson({ ok: true, id: draft.id, draft: saved ?? draft, skippedPhotos: stored.skippedPhotos }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_saved" }, 500);
  }
}
