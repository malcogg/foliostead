import { expect, it } from "vitest";
import { quoteTotals } from "./quote";

const cases = [
  { name: "1 brochure", need: 1, expectD: 25, expectA: 0, expectT: 25 },
  { name: "3 brochures (still $25 each)", need: 3, expectD: 75, expectA: 0, expectT: 75 },
  { name: "5 brochures (7-pack is cheaper than 5×$25)", need: 5, expectD: 100, expectA: 0, expectT: 100 },
  {
    name: "5 brochures + 50 Premium prints for 1 property",
    need: 5,
    prints: [{ stock: "premium" as const, copies: 50 as const, runs: 1 }],
    expectD: 100,
    expectA: 195,
    expectT: 295,
  },
  { name: "7 brochures (7-pack)", need: 7, expectD: 100, expectA: 0, expectT: 100 },
  { name: "15 brochures (two 7-packs + 1)", need: 15, expectD: 225, expectA: 0, expectT: 225 },
  { name: "20 brochures (20-pack)", need: 20, expectD: 250, expectA: 0, expectT: 250 },
  { name: "50 brochures (50-pack)", need: 50, expectD: 500, expectA: 0, expectT: 500 },
  { name: "60 brochures (50-pack + 10 at $10)", need: 60, expectD: 600, expectA: 0, expectT: 600 },
  {
    name: "5 brochures + rush all 5 + custom template + 50 Premium × 1 + shipping",
    need: 5,
    prints: [{ stock: "premium" as const, copies: 50 as const, runs: 1 }],
    qtys: { rush: 5, custom: 1, ship: 1 },
    expectD: 100,
    expectA: 75 + 199 + 195 + 15,
    expectT: 584,
  },
];

it("pins the price-sheet worked examples", () => {
  for (const item of cases) {
    expect(quoteTotals(item), item.name).toEqual({ d: item.expectD, a: item.expectA, t: item.expectT });
  }
});
