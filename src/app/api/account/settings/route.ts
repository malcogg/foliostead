import { accountJson, accountUser } from "@/lib/account-route";
import { readSettingsWrite, saveSettings } from "@/lib/account";
import { getSql } from "@/lib/db";

export async function PUT(request: Request) {
  const gate = await accountUser();
  if (gate instanceof Response) return gate;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return accountJson({ ok: false, error: "bad_request" }, 400);
  }
  const input = readSettingsWrite(body);
  if (!input) return accountJson({ ok: false, error: "bad_request" }, 400);
  const sql = getSql();
  if (!sql) return accountJson({ ok: false, error: "not_connected" }, 503);
  try {
    await saveSettings(sql, gate.userId, input);
  } catch {
    return accountJson({ ok: false, error: "not_saved" }, 500);
  }
  return accountJson({ ok: true }, 200);
}
