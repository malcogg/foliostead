import { describe, expect, it } from "vitest";
import { brochureQuote, brochureStep } from "./brochure-packs";

describe("brochure packs", () => {
  it("pins the homepage pack prices", () => {
    expect(brochureQuote(1)).toMatchObject({ n: 1, pay: 25, payLabel: "$25", eachLabel: "$25" });
    expect(brochureQuote(3)).toMatchObject({ n: 3, pay: 75 });
    expect(brochureQuote(4)).toMatchObject({ n: 7, pay: 100, eachLabel: "about $14.29" });
    expect(brochureQuote(8)).toMatchObject({ n: 20, pay: 250 });
    expect(brochureQuote(21)).toMatchObject({ n: 50, pay: 500 });
    expect(brochureQuote(51)).toMatchObject({ n: 51, pay: 510 });
  });

  it("steps the same way as the homepage stepper", () => {
    expect(brochureStep(1, 1)).toBe(2);
    expect(brochureStep(3, 1)).toBe(7);
    expect(brochureStep(7, 1)).toBe(20);
    expect(brochureStep(20, -1)).toBe(7);
    expect(brochureStep(1, -1)).toBe(1);
  });
});
