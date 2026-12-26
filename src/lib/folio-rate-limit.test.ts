import { describe, expect, it } from "vitest";
import type { Sql } from "./db";
import { ASK_COOLDOWN_MS, claimFolioSlot, editCapFor } from "./folio-rate-limit";

function memoryEvents() {
  const events: { userId: string; kind: string; created: number }[] = [];
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    if (text.includes("from folio_ai_event") && text.includes("order by created_at")) {
      const userId = String(values[0] ?? "");
      const kind = String(values[1] ?? "");
      const rows = events.filter((event) => event.userId === userId && event.kind === kind);
      const last = rows[rows.length - 1];
      return last ? [{ created_at: new Date(last.created) }] : [];
    }
    if (text.includes("count(*)") && text.includes("from folio_ai_event")) {
      const userId = String(values[0] ?? "");
      const kind = String(values[1] ?? "");
      return [{ n: events.filter((event) => event.userId === userId && event.kind === kind).length }];
    }
    if (text.includes("insert into folio_ai_event")) {
      events.push({ userId: String(values[0] ?? ""), kind: String(values[2] ?? ""), created: Date.now() });
      return [];
    }
    throw new Error(text);
  };
  return { sql, events };
}

describe("folio rate limit", () => {
  it("blocks a second ask inside the cooldown", async () => {
    const db = memoryEvents();
    expect(await claimFolioSlot(db.sql, { userId: "u1", brochureId: null, kind: "ask", unlimited: false })).toEqual({ ok: true });
    const blocked = await claimFolioSlot(db.sql, { userId: "u1", brochureId: null, kind: "ask", unlimited: false });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.status).toBe(429);
  });

  it("lets unlimited emails skip the hourly cap but keep the short cooldown", async () => {
    expect(editCapFor("draft", true)).toBe(Number.POSITIVE_INFINITY);
    expect(editCapFor("draft", false)).toBe(5);
    expect(ASK_COOLDOWN_MS).toBe(3000);
    const db = memoryEvents();
    for (let i = 0; i < 3; i += 1) {
      db.events.push({ userId: "u2", kind: "ask", created: Date.now() - 10_000 - i });
    }
    const allowed = await claimFolioSlot(db.sql, { userId: "u2", brochureId: null, kind: "ask", unlimited: true });
    expect(allowed).toEqual({ ok: true });
  });
});
