import { getSql } from "@/lib/db";
import { notificationJson, notificationUser } from "@/lib/notification-route";
import { markNotificationsRead, readNoticeKeys } from "@/lib/tenant";

export async function POST(request: Request) {
  const gate = await notificationUser();
  if (gate instanceof Response) return gate;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return notificationJson({ ok: false, error: "bad_request" }, 400);
  }
  const keys = readNoticeKeys(body);
  if (!keys) return notificationJson({ ok: false, error: "bad_request" }, 400);
  const sql = getSql();
  if (!sql) return notificationJson({ ok: false, error: "not_connected" }, 503);
  try {
    await markNotificationsRead(sql, gate.userId, keys);
  } catch {
    return notificationJson({ ok: false, error: "not_saved" }, 500);
  }
  return notificationJson({ ok: true }, 200);
}
