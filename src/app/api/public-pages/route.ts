import { accountJson, accountUser } from "@/lib/account-route";
import { getSql } from "@/lib/db";
import {
  readAgentPageSettings,
  readCompanyPageSettings,
  readOwnerPublicPages,
  saveAgentPage,
  saveCompanyPage,
} from "@/lib/public-pages";

export async function GET() {
  const gate = await accountUser();
  if (gate instanceof Response) return gate;
  const sql = getSql();
  if (!sql) return accountJson({ ok: false, error: "not_connected" }, 503);
  try {
    const pages = await readOwnerPublicPages(sql, gate.userId);
    return accountJson({ ok: true, ...pages }, 200);
  } catch {
    return accountJson({ ok: false, error: "not_loaded" }, 500);
  }
}

export async function PUT(request: Request) {
  const gate = await accountUser();
  if (gate instanceof Response) return gate;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return accountJson({ ok: false, error: "bad_request" }, 400);
  }
  const row = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const sql = getSql();
  if (!sql) return accountJson({ ok: false, error: "not_connected" }, 503);
  try {
    if (row.kind === "company") {
      const slugs = await saveCompanyPage(sql, gate.userId, readCompanyPageSettings(row.settings));
      return accountJson({ ok: true, ...slugs }, 200);
    }
    if (row.kind === "agent") {
      const slugs = await saveAgentPage(sql, gate.userId, readAgentPageSettings(row.settings));
      return accountJson({ ok: true, ...slugs }, 200);
    }
    return accountJson({ ok: false, error: "bad_request" }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return accountJson({ ok: false, error: message === "not_migrated" ? "not_migrated" : "not_saved" }, message === "not_migrated" ? 503 : 500);
  }
}
