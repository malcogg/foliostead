/** Launch price sheet from public/pricing-tool.html. Amounts are dollars, not credits. */

export const STOCKS = {
  standard: { name: "Standard 100lb gloss", prices: { 25: 75, 50: 125, 100: 200 } },
  premium: { name: "Premium 130lb silk/matte, soft-touch cover", prices: { 25: 120, 50: 195, 100: 320 } },
  luxury: { name: "Luxury 16pt cover + soft-touch + spot UV", prices: { 25: 185, 50: 295, 100: 480 } },
} as const;

export type StockId = keyof typeof STOCKS;
export type Copies = 25 | 50 | 100;

export const ADDON_PRICE = { rush: 15, custom: 199, social: 15, flyer: 10, qr: 10, ship: 15 } as const;
export type AddonId = keyof typeof ADDON_PRICE;

export const DIGITAL_PACKS = [
  { n: 1, p: 25, k: "Single" },
  { n: 7, p: 100, k: "7-pack" },
  { n: 20, p: 250, k: "20-pack" },
  { n: 50, p: 500, k: "50-pack" },
] as const;

export type PrintRun = { stock: StockId; copies: Copies; runs: number };

export function bestDigital(need: number) {
  need = Math.max(0, Math.floor(+need || 0));
  if (need === 0) return { cost: 0, qty: 0, items: [] as { k: string; count: number; line: number }[] };
  if (need >= 50) {
    const packs = Math.floor(need / 50);
    const rest = need % 50;
    const items = [];
    if (packs) items.push({ k: "50-pack", count: packs, line: packs * 500 });
    if (rest) items.push({ k: "Additional brochure", count: rest, line: rest * 10 });
    return { cost: need * 10, qty: need, items };
  }
  const max = need + 50;
  const dp: ({ cost: number; bag: Record<string, number> } | null)[] = Array(max + 1).fill(null);
  dp[0] = { cost: 0, bag: {} };
  for (let quantity = 0; quantity <= max; quantity++) {
    const current = dp[quantity];
    if (!current) continue;
    for (const pack of DIGITAL_PACKS) {
      const next = quantity + pack.n;
      if (next > max) continue;
      const bag = { ...current.bag, [pack.k]: (current.bag[pack.k] || 0) + 1 };
      const cost = current.cost + pack.p;
      const nextSlot = dp[next];
      if (!nextSlot || cost < nextSlot.cost) dp[next] = { cost, bag };
    }
  }
  let best: { cost: number; qty: number; bag: Record<string, number> } | null = null;
  for (let quantity = need; quantity <= max; quantity++) {
    const slot = dp[quantity];
    if (!slot) continue;
    if (!best || slot.cost < best.cost || (slot.cost === best.cost && quantity > best.qty)) {
      best = { cost: slot.cost, qty: quantity, bag: slot.bag };
    }
  }
  if (!best) return { cost: 0, qty: 0, items: [] };
  const order = ["50-pack", "20-pack", "7-pack", "Single"];
  const items = order
    .filter((key) => best.bag[key])
    .map((key) => {
      const pack = DIGITAL_PACKS.find((item) => item.k === key)!;
      return { k: key, count: best.bag[key], line: best.bag[key] * pack.p };
    });
  return { cost: best.cost, qty: best.qty, items };
}

export function quoteTotals(input: { need: number; prints?: PrintRun[]; qtys?: Partial<Record<AddonId, number>> }) {
  const digital = bestDigital(input.need);
  let addons = 0;
  for (const run of input.prints ?? []) {
    addons += STOCKS[run.stock].prices[run.copies] * run.runs;
  }
  for (const key of Object.keys(ADDON_PRICE) as AddonId[]) {
    addons += (input.qtys?.[key] ?? 0) * ADDON_PRICE[key];
  }
  return { d: digital.cost, a: addons, t: digital.cost + addons };
}
