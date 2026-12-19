import { auth } from "@clerk/nextjs/server";
import { clerkConfigured } from "./payments";

export function notificationJson(body: { ok: false; error: string } | { ok: true }, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

/** Signed-out callers get JSON 401. Keyless mode never writes. */
export async function notificationUser(): Promise<{ userId: string } | Response> {
  if (!clerkConfigured()) return notificationJson({ ok: false, error: "not_connected" }, 503);
  const { userId } = await auth();
  if (!userId) return notificationJson({ ok: false, error: "unauthorized" }, 401);
  return { userId };
}
