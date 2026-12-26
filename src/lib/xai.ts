export const DEFAULT_XAI_MODEL = "grok-4.3";
export const XAI_TIMEOUT_MS = 45_000;
const XAI_URL = "https://api.x.ai/v1/chat/completions";

export type XaiMessage = { role: "system" | "user" | "assistant"; content: string };

export type XaiOk = { ok: true; text: string; json: unknown };
export type XaiFail = { ok: false; error: "not_connected" | "timeout" | "network" | "invalid_json" | "empty" };
export type XaiResult = XaiOk | XaiFail;

export function xaiConfigured() {
  return Boolean(process.env.XAI_API_KEY);
}

export function xaiModel() {
  const override = process.env.XAI_MODEL?.trim();
  return override || DEFAULT_XAI_MODEL;
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    try {
      return JSON.parse(trimmed.slice(start, end + 1)) as unknown;
    } catch {
      return null;
    }
  }
}

/** Server-only xAI chat call. Never logs the API key or the raw secret. */
export async function xaiChatJson(messages: XaiMessage[], timeoutMs = XAI_TIMEOUT_MS): Promise<XaiResult> {
  const key = process.env.XAI_API_KEY;
  if (!key) return { ok: false, error: "not_connected" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(XAI_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: xaiModel(),
        temperature: 0.3,
        messages,
      }),
      signal: controller.signal,
    });
    if (!response.ok) return { ok: false, error: "network" };
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return { ok: false, error: "invalid_json" };
    }
    const text =
      payload && typeof payload === "object" && "choices" in payload
        ? String(
            ((payload as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message?.content ?? "") as string,
          )
        : "";
    if (!text.trim()) return { ok: false, error: "empty" };
    const json = extractJson(text);
    if (json == null) return { ok: false, error: "invalid_json" };
    return { ok: true, text, json };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return { ok: false, error: "timeout" };
    return { ok: false, error: "network" };
  } finally {
    clearTimeout(timer);
  }
}
