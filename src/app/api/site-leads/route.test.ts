import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Row, Sql } from "@/lib/db";

const getSql = vi.fn();
const claimSlot = vi.fn();
const deliverResend = vi.fn();
const releaseQuota = vi.fn();

vi.mock("@/lib/db", () => ({
  getSql: () => getSql(),
}));

vi.mock("@/lib/outbound", async () => {
  const actual = await vi.importActual<typeof import("@/lib/outbound")>("@/lib/outbound");
  return {
    ...actual,
    claimSlot: (...args: unknown[]) => claimSlot(...args),
    deliverResend: (...args: unknown[]) => deliverResend(...args),
    releaseQuota: (...args: unknown[]) => releaseQuota(...args),
  };
});

function sqlMock(count: number) {
  const calls: string[] = [];
  const sql = (async (strings: TemplateStringsArray) => {
    const text = strings.join("?");
    calls.push(text);
    if (text.includes("count(*)")) return [{ n: count }] as Row[];
    return [] as Row[];
  }) as Sql;
  return { sql, calls };
}

describe("POST /api/site-leads", () => {
  const previousKey = process.env.RESEND_API_KEY;

  beforeEach(() => {
    getSql.mockReset();
    claimSlot.mockReset();
    deliverResend.mockReset();
    releaseQuota.mockReset();
    delete process.env.RESEND_API_KEY;
  });

  afterEach(() => {
    if (previousKey) process.env.RESEND_API_KEY = previousKey;
    else delete process.env.RESEND_API_KEY;
  });

  it("returns 503 when the database is missing", async () => {
    getSql.mockReturnValue(null);
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/site-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "waitlist", email: "ada@example.com", sourcePath: "/" }),
      }),
    );
    expect(response.status).toBe(503);
  });

  it("saves a lead without claiming the mail quota when Resend is off", async () => {
    const { sql, calls } = sqlMock(0);
    getSql.mockReturnValue(sql);
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/site-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "waitlist", email: "ada@example.com", role: "Dealer", sourcePath: "/" }),
      }),
    );
    expect(response.status).toBe(200);
    expect(calls.some((text) => text.includes("insert into site_lead"))).toBe(true);
    expect(claimSlot).not.toHaveBeenCalled();
  });

  it("saves a lead even when the mail quota is spent", async () => {
    process.env.RESEND_API_KEY = "re_test";
    const { sql, calls } = sqlMock(0);
    getSql.mockReturnValue(sql);
    claimSlot.mockResolvedValue("daily_limit");
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/site-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "waitlist", email: "ada@example.com", sourcePath: "/" }),
      }),
    );
    expect(response.status).toBe(200);
    expect(calls.some((text) => text.includes("insert into site_lead"))).toBe(true);
    expect(claimSlot).toHaveBeenCalledOnce();
    expect(deliverResend).not.toHaveBeenCalled();
  });

  it("returns 429 after five leads from the same address in an hour", async () => {
    const { sql } = sqlMock(5);
    getSql.mockReturnValue(sql);
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/site-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "waitlist", email: "ada@example.com", sourcePath: "/" }),
      }),
    );
    expect(response.status).toBe(429);
  });
});
