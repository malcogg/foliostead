/** One-time brochure packs. Same amounts as public/assets/brochure-price.js. */

const MAX = 200;

export type BrochureQuote = {
  n: number;
  pay: number;
  payLabel: string;
  eachLabel: string;
  save: number;
  saveLabel: string;
  qtyLabel: string;
  cover: string;
  atMax: boolean;
};

function usd(n: number) {
  const rounded = Math.round(n * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 0.001) return `$${Math.round(rounded)}`;
  return `$${rounded.toFixed(2)}`;
}

export function brochureQuote(count: number): BrochureQuote {
  let n = count | 0;
  if (n < 1) n = 1;
  if (n > MAX) n = MAX;

  let qty: number;
  let pay: number;
  let eachLabel: string;
  let cover: string;

  if (n <= 3) {
    qty = n;
    pay = n * 25;
    eachLabel = "$25";
    cover = n === 1 ? "1 brochure at $25." : `You get ${n} brochures at $25 each.`;
  } else if (n <= 7) {
    qty = 7;
    pay = 100;
    eachLabel = "about $14.29";
    cover = "You get 7. The 7-pack is the price from 4 brochures up.";
  } else if (n <= 20) {
    qty = 20;
    pay = 250;
    eachLabel = "$12.50";
    cover = "You get 20. The 20-pack is the price from 8 brochures up.";
  } else if (n <= 50) {
    qty = 50;
    pay = 500;
    eachLabel = "$10";
    cover = "You get 50. The 50-pack is the price from 21 brochures up.";
  } else {
    qty = n;
    pay = 500 + (n - 50) * 10;
    eachLabel = "$10";
    cover = `50 brochures, plus ${n - 50} more at $10 each.`;
  }

  const save = qty * 25 - pay;
  return {
    n: qty,
    pay,
    payLabel: usd(pay),
    eachLabel,
    save,
    saveLabel: save > 0 ? usd(save) : "$0",
    qtyLabel: qty === 1 ? "1 brochure" : `${qty} brochures`,
    cover,
    atMax: qty >= MAX,
  };
}

export function brochureStep(count: number, dir: number) {
  const cur = brochureQuote(count).n;
  if (dir > 0) {
    if (cur < 3) return cur + 1;
    if (cur < 7) return 7;
    if (cur < 20) return 20;
    if (cur < 50) return 50;
    return Math.min(MAX, cur + 1);
  }
  if (cur > 50) return cur - 1;
  if (cur > 20) return 20;
  if (cur > 7) return 7;
  if (cur > 3) return 3;
  return Math.max(1, cur - 1);
}
