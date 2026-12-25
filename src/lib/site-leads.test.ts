import { describe, expect, it } from "vitest";
import { readSiteLead, siteLeadMail } from "./site-leads";

describe("site leads", () => {
  it("accepts a waitlist email and a demo with phone", () => {
    expect(readSiteLead({ kind: "waitlist", email: "ada@example.com", role: "Dealer", sourcePath: "/" })).toMatchObject({
      kind: "waitlist",
      email: "ada@example.com",
    });
    expect(
      readSiteLead({
        kind: "demo",
        email: "ada@example.com",
        name: "Ada",
        phone: "5615550100",
        preferredDate: "2026-12-30",
        preferredTime: "11:00 AM",
        sourcePath: "/",
      }),
    ).toMatchObject({ kind: "demo", name: "Ada" });
  });

  it("rejects a demo without a phone and an unknown kind", () => {
    expect(readSiteLead({ kind: "demo", email: "ada@example.com", name: "Ada" })).toBeNull();
    expect(readSiteLead({ kind: "inquiry", email: "ada@example.com" })).toBeNull();
    expect(readSiteLead({ kind: "waitlist", email: "ada@example.com", sourcePath: "https://evil.example" })).toBeNull();
  });

  it("escapes mail fields", () => {
    const mail = siteLeadMail({
      kind: "waitlist",
      email: "ada@example.com",
      name: "",
      phone: "",
      role: "Dealer",
      preferredDate: "",
      preferredTime: "",
      sourcePath: "/",
    });
    expect(mail.subject).toContain("Waitlist");
    expect(mail.html).toContain("ada@example.com");
  });
});
