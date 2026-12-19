import { readAccountProfile } from "@/lib/account";
import { createOwnedDraft, emptyBrand, readDraftCreate } from "@/lib/brochure-draft";
import { brochureJson, brochureUser } from "@/lib/brochure-route";
import { getSql } from "@/lib/db";

export async function POST(request: Request) {
  const gate = await brochureUser();
  if (gate instanceof Response) return gate;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return brochureJson({ ok: false, error: "bad_request" }, 400);
  }
  const input = readDraftCreate(body);
  if (!input) return brochureJson({ ok: false, error: "bad_request" }, 400);
  const sql = getSql();
  if (!sql) return brochureJson({ ok: false, error: "not_connected" }, 503);
  try {
    const profile = await readAccountProfile(sql, gate.userId);
    const brand = profile
      ? {
          companyName: profile.companyName,
          contactName: profile.contactName,
          contactPhone: profile.contactPhone,
          contactEmail: profile.contactEmail,
          colors: profile.colors,
        }
      : emptyBrand;
    const draft = await createOwnedDraft(sql, gate.userId, input, brand);
    return brochureJson({ ok: true, id: draft.id, draft }, 200);
  } catch {
    return brochureJson({ ok: false, error: "not_saved" }, 500);
  }
}
