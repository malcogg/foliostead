/* One-time brochure packs. Not credits, and not a subscription.
   1–3 are $25 each. 4–7 land on the 7-pack ($100). 8–20 land on the
   20-pack ($250). 21–50 land on the 50-pack ($500). Past 50, each
   extra brochure is $10. Founding 100 lifetime access is separate. */
(function (root) {
  var LIFE = 599;
  var MAX = 200;

  function usd(n) {
    var r = Math.round(n * 100) / 100;
    if (Math.abs(r - Math.round(r)) < 0.001) return "$" + Math.round(r);
    return "$" + r.toFixed(2);
  }

  function quote(n) {
    n = n | 0;
    if (n < 1) n = 1;
    if (n > MAX) n = MAX;
    var qty, pay, eachLabel, key, cover;
    if (n <= 3) {
      qty = n;
      pay = n * 25;
      eachLabel = "$25";
      key = "1";
      cover = n === 1 ? "1 brochure at $25." : "You get " + n + " brochures at $25 each.";
    } else if (n <= 7) {
      qty = 7;
      pay = 100;
      eachLabel = "about $14.29";
      key = "7";
      cover = "You get 7. The 7-pack is the price from 4 brochures up.";
    } else if (n <= 20) {
      qty = 20;
      pay = 250;
      eachLabel = "$12.50";
      key = "20";
      cover = "You get 20. The 20-pack is the price from 8 brochures up.";
    } else if (n <= 50) {
      qty = 50;
      pay = 500;
      eachLabel = "$10";
      key = "50";
      cover = "You get 50. The 50-pack is the price from 21 brochures up.";
    } else {
      qty = n;
      pay = 500 + (n - 50) * 10;
      eachLabel = "$10";
      key = "50";
      cover = "50 brochures, plus " + (n - 50) + " more at $10 each.";
    }
    var save = qty * 25 - pay;
    return {
      n: qty,
      pay: pay,
      payLabel: usd(pay),
      eachLabel: eachLabel,
      key: key,
      save: save,
      saveLabel: save > 0 ? usd(save) : "$0",
      qtyLabel: qty === 1 ? "1 brochure" : qty + " brochures",
      cover: cover,
      atMax: qty >= MAX
    };
  }

  function step(n, dir) {
    var cur = quote(n).n;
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

  root.FolioPrice = {
    quote: quote,
    step: step,
    usd: usd,
    life: {
      pay: LIFE,
      payLabel: usd(LIFE),
      eachLabel: "Unlimited",
      qtyLabel: "Lifetime",
      cover: "One-time payment. Not a pack size. One account, unlimited brochures. 3D rooms are extra."
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
