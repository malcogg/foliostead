import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { FOUNDING_100, PACKS, P, PLANS, WALK_ROOM_CREDITS, creditsFor, foundingOffer, sampleBookCredits, tenPageQuotes } from "./pricing";

describe("pricing", () => {
  it("pins P and the packs", () => {
    expect(P).toEqual({
      discover: 9,
      import: 16,
      page: 15,
      premium: 5,
      d3: 40,
      nearby: 66,
      copyBasic: 10,
      copyPrem: 40,
      rerender: 25,
      pdf: 25,
      hostMonth: 30,
      lead: 10,
      email: 1,
      insights: 10,
      domain: 300,
      badge: 10,
    });
    expect(PACKS).toEqual([
      { usd: 10, cr: 1000, bonus: 0 },
      { usd: 20, cr: 2100, bonus: 5 },
      { usd: 50, cr: 5500, bonus: 10 },
      { usd: 100, cr: 11500, bonus: 15 },
      { usd: 250, cr: 30000, bonus: 20 },
    ]);
  });

  it("pins creditsFor", () => {
    expect(creditsFor(0)).toEqual({ cr: 0, bonus: 0 });
    expect(creditsFor(9)).toEqual({ cr: 900, bonus: 0 });
    expect(creditsFor(10)).toEqual({ cr: 1000, bonus: 0 });
    expect(creditsFor(20)).toEqual({ cr: 2100, bonus: 5 });
    expect(creditsFor(50)).toEqual({ cr: 5500, bonus: 10 });
    expect(creditsFor(100)).toEqual({ cr: 11500, bonus: 15 });
    expect(creditsFor(250)).toEqual({ cr: 30000, bonus: 20 });
  });

  it("pins plan caps and locks for v2.js parity", () => {
    expect(PLANS.free.maxPages).toBe(10);
    expect(PLANS.payg.maxPages).toBe(20);
    expect(PLANS.power.maxPages).toBe(20);
    expect(PLANS.free.locked).toEqual([
      "pages20",
      "premiumTpl",
      "d3",
      "followups",
      "domain",
      "badge",
      "printpdf",
      "insights",
      "leads",
      "autotopup",
      "live",
      "team",
    ]);
    expect(PLANS.payg.locked).toEqual(["team"]);
    expect(PLANS.power.locked).toEqual(["team"]);
    expect(PLANS.power.final).toBe(28460);
    expect(PLANS.free.sub).toBe("200 free credits a month");
    const hash = createHash("sha256").update(JSON.stringify(PLANS)).digest("hex");
    expect(hash).toBe("8d5815b42967c1d7432ba18c6b43b66a8bc2693b942988c52e41ff38072264df");
  });

  it("pins the 10-page credit cards and the 25-page sample", () => {
    expect(tenPageQuotes()).toEqual({ agentWrites: 205, standard: 281, premium: 401 });
    expect(sampleBookCredits()).toBe(416);
  });

  it("pins the 3D room walk and Founding 100 offer", () => {
    expect(P.d3).toBe(40);
    expect(WALK_ROOM_CREDITS).toBe(1500);
    expect(FOUNDING_100.early).toEqual({
      through: 25,
      usd: 599,
      href: "https://buy.stripe.com/cNidR8dp85P3e3A3CvgjC01",
    });
    expect(FOUNDING_100.later).toEqual({
      through: 100,
      usd: 999,
      href: "https://buy.stripe.com/7sYbJ084O7Xb0cKb4XgjC00",
    });
    expect(foundingOffer()).toEqual(FOUNDING_100.early);
  });
});
