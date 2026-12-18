import { readFlipLink } from "@/lib/flip-link";
import { isLiveBook } from "@/lib/brochure-send";
import { mailConfigured } from "@/lib/db";
import { clientIp, hashIp, honeypotFilled, requestHost } from "@/lib/guard";
import { readLead, saveAndAlert } from "@/lib/leads";
import { mailJson } from "@/lib/outbound";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return mailJson({ ok: false, error: "bad_request" });
  }
  if (honeypotFilled(body)) return mailJson({ ok: false, error: "bad_request" });
  const lead = readLead(body, requestHost(request));
  if (!lead) return mailJson({ ok: false, error: "bad_request" });
  if (!mailConfigured()) return mailJson({ ok: false, error: "not_connected" });
  let kind: ReturnType<typeof readFlipLink> = null;
  try {
    kind = readFlipLink(decodeURIComponent(new URL(lead.url).pathname.slice(3)));
  } catch {
    return mailJson({ ok: false, error: "not_connected" });
  }
  if (!kind || !isLiveBook(kind)) return mailJson({ ok: false, error: "bad_request" });
  return mailJson(await saveAndAlert(lead, kind, hashIp(clientIp(request))));
}
