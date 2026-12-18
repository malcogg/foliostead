import { afterEach, describe, expect, it } from "vitest";
import { emailContent, readSend, saveAndSend } from "./brochure-send";
import type { Row, Sql } from "./db";
import { hashIp, honeypotFilled, oneEmail } from "./guard";
import { leadContent, readLead, saveAndAlert } from "./leads";
import { resendBody, type Outbound } from "./outbound";

const book: Row = {
  id: "44444444-4444-4444-8444-444444444444",
  street_address: "1660 S Highway A1A #122",
  price: "$1,435,000",
  agent_name: "Matthew Pfohl",
  agent_email: "mpfohl@activelifeproperties.com",
};

const send = {
  to: "friend@example.com",
  url: "https://www.foliostead.app/b/EXAMPLE",
  address: "1660 S Highway A1A #122",
  price: "$1,435,000",
  agent: "Matthew Pfohl",
};

const lead = {
  name: "Ada",
  email: "ada@example.com",
  phone: "5615550100",
  url: "https://www.foliostead.app/b/EXAMPLE",
  date: "2026-12-17",
  time: "9:00 AM",
};

function memorySql(options?: { quota?: number; ips?: number; book?: Row | null }) {
  let quota = options?.quota ?? 0;
  let ips = options?.ips ?? 0;
  const calls: string[] = [];
  const sql: Sql = async (strings, ...values) => {
    const text = strings.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    calls.push(text);
    if (text.includes("from brochure")) return options?.book === null ? [] : [options?.book ?? book];
    if (text.includes("insert into email_quota")) {
      if (quota >= 90) return [];
      quota += 1;
      return [{ sent: quota }];
    }
    if (text.includes("insert into send_ip")) {
      if (ips >= 5) return [];
      ips += 1;
      return [{ ip_hash: values[0] }];
    }
    if (text.includes("update email_quota")) {
      quota = Math.max(0, quota - 1);
      return [];
    }
    if (text.includes("insert into share") || text.includes("insert into lead")) return [{ id: "row-1" }];
    if (text.includes("update share") || text.includes("update lead")) return [];
    throw new Error(text);
  };
  return { sql, calls, quota: () => quota };
}

const saved = { DATABASE_URL: process.env.DATABASE_URL, RESEND_API_KEY: process.env.RESEND_API_KEY };

afterEach(() => {
  if (saved.DATABASE_URL === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = saved.DATABASE_URL;
  if (saved.RESEND_API_KEY === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = saved.RESEND_API_KEY;
});

function connected() {
  process.env.DATABASE_URL = "postgres://unit-test";
  process.env.RESEND_API_KEY = "unit-test";
}

describe("brochure mail", () => {
  it("accepts one email and rejects a second recipient", () => {
    expect(oneEmail("friend@example.com")).toBe("friend@example.com");
    expect(oneEmail("a@b.co,c@d.co")).toBeNull();
    expect(oneEmail("a@b.co;c@d.co")).toBeNull();
    expect(readSend({ ...send, to: ["a@b.co", "c@d.co"] }, "www.foliostead.app")).toBeNull();
    expect(honeypotFilled({ company: "bot" })).toBe(true);
    expect(honeypotFilled({ company: "" })).toBe(false);
    expect(hashIp("203.0.113.7")).toMatch(/^[a-f0-9]{64}$/);
    expect(hashIp("203.0.113.7")).not.toContain("203.0.113.7");
  });

  it("keeps the locked share email", () => {
    const mail = emailContent(send);
    expect(mail.subject).toBe("1660 S Highway A1A #122");
    expect(mail.text).toBe(
      [
        "1660 S Highway A1A #122",
        "$1,435,000",
        "",
        "Open the brochure:",
        "https://www.foliostead.app/b/EXAMPLE",
        "",
        "Presented by Matthew Pfohl",
        "",
        "Sent with Foliostead because someone shared this brochure with you.",
      ].join("\n"),
    );
    const body = resendBody(
      { to: send.to, replyTo: "mpfohl@activelifeproperties.com", subject: mail.subject, text: mail.text, html: mail.html },
      "Foliostead <share@foliostead.app>",
    );
    expect(body?.to).toEqual(["friend@example.com"]);
    expect(body?.reply_to).toBe("mpfohl@activelifeproperties.com");
  });

  it("stays not_connected until the database and Resend are set", async () => {
    delete process.env.DATABASE_URL;
    delete process.env.RESEND_API_KEY;
    let called = false;
    const result = await saveAndSend(send, "a1a3d", "hash", {
      sql: async () => {
        throw new Error("no database");
      },
      deliver: async () => {
        called = true;
        return "nope";
      },
    });
    expect(result).toEqual({ ok: false, error: "not_connected" });
    expect(called).toBe(false);
  });

  it("saves a share, then sends one email from the agent", async () => {
    connected();
    const db = memorySql();
    const sent: Outbound[] = [];
    const result = await saveAndSend(send, "a1a3d", "hash", {
      sql: db.sql,
      deliver: async (mail) => {
        sent.push(mail);
        return "msg_1";
      },
    });
    expect(result).toEqual({ ok: true });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("friend@example.com");
    expect(sent[0]?.replyTo).toBe("mpfohl@activelifeproperties.com");
    expect(db.calls.some((query) => query.includes("status = 'sent'"))).toBe(true);
    expect(db.quota()).toBe(1);
  });

  it("does not send once the daily or hourly cap is hit", async () => {
    connected();
    const daily = memorySql({ quota: 90 });
    const hourly = memorySql({ ips: 5 });
    const deliver = async () => "should-not-send";
    expect(await saveAndSend(send, "a1a3d", "hash", { sql: daily.sql, deliver })).toEqual({
      ok: false,
      error: "daily_limit",
    });
    expect(await saveAndSend(send, "a1a3d", "hash", { sql: hourly.sql, deliver })).toEqual({
      ok: false,
      error: "rate_limit",
    });
    expect(hourly.quota()).toBe(0);
  });

  it("leaves the share failed when Resend declines", async () => {
    connected();
    const db = memorySql();
    const result = await saveAndSend(send, "a1a3d", "hash", {
      sql: db.sql,
      deliver: async () => null,
    });
    expect(result).toEqual({ ok: false, error: "not_sent" });
    expect(db.calls.some((query) => query.includes("status = 'failed'"))).toBe(true);
    expect(db.quota()).toBe(0);
  });
});

describe("lead mail", () => {
  it("replies to the visitor and sends to the agent", async () => {
    connected();
    expect(readLead({ ...lead, email: "ada@example.com,other@example.com" }, "www.foliostead.app")).toBeNull();
    const mail = leadContent({
      address: "1660 S Highway A1A #122",
      price: "$1,435,000",
      url: lead.url,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      showing: "2026-12-17 · 9:00 AM",
    });
    expect(mail.subject).toBe("Inquiry: 1660 S Highway A1A #122");
    const db = memorySql();
    const sent: Outbound[] = [];
    const result = await saveAndAlert(lead, "a1a3d", "hash", {
      sql: db.sql,
      deliver: async (message) => {
        sent.push(message);
        return "msg_2";
      },
    });
    expect(result).toEqual({ ok: true });
    expect(sent[0]?.to).toBe("mpfohl@activelifeproperties.com");
    expect(sent[0]?.replyTo).toBe("ada@example.com");
    expect(sent[0]?.to.includes(",")).toBe(false);
  });

  it("stays not_connected when mail is not set up", async () => {
    delete process.env.DATABASE_URL;
    delete process.env.RESEND_API_KEY;
    const result = await saveAndAlert(lead, "a1a3d", "hash", {
      sql: async () => [],
      deliver: async () => "nope",
    });
    expect(result).toEqual({ ok: false, error: "not_connected" });
  });
});
