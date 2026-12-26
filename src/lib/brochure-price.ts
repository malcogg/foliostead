export const BROCHURE_PACK_MAX = 200;

export function usd(n: number) {
  const rounded = Math.round(n * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 0.001) return `$${Math.round(rounded)}`;
  return `$${rounded.toFixed(2)}`;
}

export function quoteBrochurePack(n: number) {
  let count = n | 0;
  if (count < 1) count = 1;
  if (count > BROCHURE_PACK_MAX) count = BROCHURE_PACK_MAX;
  let qty: number;
  let pay: number;
  let eachLabel: string;
  let cover: string;
  if (count <= 3) {
    qty = count;
    pay = count * 25;
    eachLabel = "$25";
    cover = count === 1 ? "1 brochure at $25." : `You get ${count} brochures at $25 each.`;
  } else if (count <= 7) {
    qty = 7;
    pay = 100;
    eachLabel = "about $14.29";
    cover = "You get 7. The 7-pack is the price from 4 brochures up.";
  } else if (count <= 20) {
    qty = 20;
    pay = 250;
    eachLabel = "$12.50";
    cover = "You get 20. The 20-pack is the price from 8 brochures up.";
  } else if (count <= 50) {
    qty = 50;
    pay = 500;
    eachLabel = "$10";
    cover = "You get 50. The 50-pack is the price from 21 brochures up.";
  } else {
    qty = count;
    pay = 500 + (count - 50) * 10;
    eachLabel = "$10";
    cover = `50 brochures, plus ${count - 50} more at $10 each.`;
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
    atMax: qty >= BROCHURE_PACK_MAX,
  };
}

export function stepBrochurePack(n: number, dir: number) {
  const cur = quoteBrochurePack(n).n;
  if (dir > 0) {
    if (cur < 3) return cur + 1;
    if (cur < 7) return 7;
    if (cur < 20) return 20;
    if (cur < 50) return 50;
    return Math.min(BROCHURE_PACK_MAX, cur + 1);
  }
  if (cur > 50) return cur - 1;
  if (cur > 20) return 20;
  if (cur > 7) return 7;
  if (cur > 3) return 3;
  return Math.max(1, cur - 1);
}
