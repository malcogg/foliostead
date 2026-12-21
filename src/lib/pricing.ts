/** Credit prices and plans copied from public/dashboard/v2.js. Do not change a value. */

export const P = {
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
} as const;

/** 3D room walk. Separate from P.d3, which is the 360° look-around. */
export const WALK_ROOM_CREDITS = 1500;

export const FOUNDING_100 = {
  sold: null as number | null,
  early: { through: 25, usd: 599, href: "https://buy.stripe.com/cNidR8dp85P3e3A3CvgjC01" },
  later: { through: 100, usd: 999, href: "https://buy.stripe.com/7sYbJ084O7Xb0cKb4XgjC00" },
} as const;

export function foundingOffer() {
  if (FOUNDING_100.sold != null && FOUNDING_100.sold >= FOUNDING_100.early.through) return FOUNDING_100.later;
  return FOUNDING_100.early;
}

export const PACKS = [
  { usd: 10, cr: 1000, bonus: 0 },
  { usd: 20, cr: 2100, bonus: 5 },
  { usd: 50, cr: 5500, bonus: 10 },
  { usd: 100, cr: 11500, bonus: 15 },
  { usd: 250, cr: 30000, bonus: 20 },
] as const;

export function creditsFor(usd: number) {
  let bonus = 0;
  for (const pack of PACKS) if (usd >= pack.usd) bonus = pack.bonus;
  return { cr: Math.round(usd * 100 * (1 + bonus / 100)), bonus };
}

type Ledger = readonly [string, string, string, number];
type Stat = readonly [string, string];
type NumPair = readonly [string, number];
type Key = {
  name: string;
  k: string;
  scope: string;
  day: number;
  month: number;
  call: number;
  used: string;
};

type Plan = {
  label: string;
  short: string;
  sub: string;
  strip: string;
  locked: readonly string[];
  maxPages: number;
  liveMax: number | null;
  live: number;
  callsDay: number | null;
  callsToday?: number;
  split: { purchased: number; bonus: number; promo: number };
  promoNote: string;
  ledger: readonly Ledger[];
  stats: readonly Stat[];
  byAction: readonly NumPair[];
  byKey: readonly NumPair[];
  brochure: readonly [string, number, readonly NumPair[]];
  keys: readonly Key[];
  autoTopup: boolean;
  alerts: readonly [boolean, boolean, boolean];
  leadsShown: number;
  leadsTotal: number;
  final?: number;
};

const freeLocked = [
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
] as const;

export const PLANS = {
  free: {
    label: "Free",
    short: "Free",
    sub: "200 free credits a month",
    strip:
      "200 free credits a month · up to 10 pages · 2 live brochures with badge · 5 leads revealed · 30 agent calls a day",
    locked: freeLocked,
    maxPages: 10,
    liveMax: 2,
    live: 1,
    callsDay: 30,
    callsToday: 12,
    split: { purchased: 0, bonus: 0, promo: 81 },
    promoNote: "of 200, resets Jan 1",
    ledger: [
      ["Dec 1", "Free monthly credits", "—", 200],
      ["Dec 3", "Discover listings on a URL", "Claude", -P.discover],
      ["Dec 3", "Import 1 property · 16ft Studio", "Claude", -P.import],
      ["Dec 3", "Generate brochure, 6 pages", "Claude", -6 * P.page],
      ["Dec 7", "Hosting (4 days)", "Automatic", -4],
    ],
    stats: [
      ["119", "Credits spent this month"],
      ["1 of 2", "Live brochures"],
      ["8", "Leads captured (5 shown)"],
      ["12 / 30", "Agent calls today"],
    ],
    byAction: [
      ["Build (pages)", 90],
      ["Import", 25],
      ["Hosting", 4],
    ],
    byKey: [
      ["Claude", 115],
      ["Automatic (hosting)", 4],
    ],
    brochure: ["16ft Studio · Simplify Further", 119, [["Build", 90], ["Import", 25], ["Hosting", 4]]],
    keys: [
      {
        name: "Claude",
        k: "3f9a",
        scope: "generate",
        day: 200,
        month: 200,
        call: 200,
        used: "115 this month · 12 / 30 calls today",
      },
    ],
    autoTopup: false,
    alerts: [true, true, true],
    leadsShown: 5,
    leadsTotal: 8,
  },
  payg: {
    label: "Pay as you go",
    short: "Pay as you go",
    sub: "Prepaid credits, from $10",
    strip:
      "Prepaid credits · up to 20 pages · premium, 3D, nearby · every lead · follow-ups · purchased credits never expire",
    locked: ["team"],
    maxPages: 20,
    liveMax: null,
    live: 1,
    callsDay: null,
    split: { purchased: 1855, bonus: 100, promo: 0 },
    promoNote: "of 200 used, resets Jan 1",
    ledger: [
      ["Dec 1", "Free monthly credits", "—", 200],
      ["Dec 2", "Top-up $20 (+5% bonus)", "Wallet", 2100],
      ["Dec 3", "Discover listings on a URL", "Claude", -P.discover],
      ["Dec 3", "Import 1 property · 1660 S Highway A1A #122", "Claude", -P.import],
      ["Dec 3", "Generate brochure, 10 pages + nearby places", "Claude", -(10 * P.page + P.nearby)],
      ["Dec 4", "Hosting (4 days) · A1A #122", "Automatic", -4],
      ["Dec 5", "Lead captured × 2 · A1A #122", "Automatic", -2 * P.lead],
      ["Dec 5", "Auto-reply emails × 2", "Automatic", -2],
      ["Dec 6", "Re-render after edit (1 of 3 free)", "Cursor", 0],
      ["Dec 6", "3D / 360 view · A1A #122", "Cursor", -P.d3],
      ["Dec 7", "Hosting (3 days) · A1A #122", "Automatic", -3],
      ["Dec 7", "Lead captured × 1 · A1A #122", "Automatic", -P.lead],
      ["Dec 8", "Print-ready PDF with bleed", "Dashboard", -P.pdf],
    ],
    stats: [
      ["345", "Credits spent this month"],
      ["1", "Live brochure"],
      ["3", "Leads captured"],
      ["41", "Agent calls"],
    ],
    byAction: [
      ["Build (pages, 3D, nearby)", 256],
      ["Import", 25],
      ["Print-ready PDF", 25],
      ["Leads & emails", 32],
      ["Hosting", 7],
    ],
    byKey: [
      ["Claude", 241],
      ["Cursor", 40],
      ["Dashboard", 25],
      ["Automatic (hosting, leads)", 39],
    ],
    brochure: [
      "1660 S Highway A1A #122 · Active Life Properties",
      345,
      [
        ["Build and extras", 281],
        ["Hosting, leads and emails", 39],
        ["Import", 25],
      ],
    ],
    keys: [
      { name: "Claude", k: "3f9a", scope: "generate", day: 500, month: 2000, call: 300, used: "241 this month" },
      { name: "Cursor", k: "b71c", scope: "generate", day: 300, month: 1000, call: 200, used: "40 this month" },
      { name: "Website team", k: "09de", scope: "read-only", day: 0, month: 0, call: 0, used: "leads and embed only" },
    ],
    autoTopup: false,
    alerts: [true, true, true],
    leadsShown: 8,
    leadsTotal: 8,
  },
  power: {
    label: "Power user",
    short: "Power user",
    sub: "High-balance credits user",
    strip: "Same prices as pay as you go, at volume · 23 live brochures · custom domain · auto top-up on · 5 API keys with caps",
    locked: ["team"],
    maxPages: 20,
    liveMax: null,
    live: 23,
    callsDay: null,
    split: { purchased: 24960, bonus: 3500, promo: 0 },
    promoNote: "of 200 used, resets Jan 1",
    ledger: [
      ["Dec 1", "Auto top-up $100 (+15% bonus)", "Wallet", 11500],
      ["Dec 1", "Free monthly credits", "—", 200],
      ["Dec 2", "Generate 6 standard brochures", "Claude", -6 * 281],
      ["Dec 3", "Custom domain · homes.harborpine.com", "Dashboard", -P.domain],
      ["Dec 4", "Hosting (23 brochures, 4 days)", "Automatic", -92],
      ["Dec 5", "Leads captured × 18", "Automatic", -18 * P.lead],
      ["Dec 5", "Follow-up emails × 64", "Automatic", -64],
      ["Dec 6", "Generate 4 premium brochures (3D)", "Cursor", -4 * 401],
      ["Dec 6", "Insights × 10 brochures", "Dashboard", -10 * P.insights],
      ["Dec 7", "Open alerts × 22", "Automatic", -22],
      ["Dec 7", "Discover + import 14 properties", "Listings sync", -(P.discover + 14 * P.import)],
      ["Dec 8", "Hosting (23 brochures, 3 days)", "Automatic", -69],
    ],
    stats: [
      ["4,350", "Credits spent this month"],
      ["23", "Live brochures"],
      ["61", "Leads captured"],
      ["1,284", "Agent calls"],
    ],
    byAction: [
      ["Build (pages, premium, 3D, nearby)", 3290],
      ["Custom domain", 300],
      ["Leads & emails", 266],
      ["Import", 233],
      ["Hosting", 161],
      ["Insights", 100],
    ],
    byKey: [
      ["Claude", 1686],
      ["Cursor", 1604],
      ["Dashboard", 400],
      ["Listings sync", 233],
      ["Automatic", 427],
    ],
    brochure: [
      "1660 S Highway A1A #122 · Active Life Properties (premium)",
      511,
      [
        ["Build and extras", 401],
        ["Hosting, leads, emails, Insights, alerts", 110],
      ],
    ],
    keys: [
      { name: "Claude", k: "3f9a", scope: "publish", day: 3000, month: 20000, call: 600, used: "1,686 this month" },
      { name: "Cursor", k: "b71c", scope: "generate", day: 2000, month: 10000, call: 600, used: "1,604 this month" },
      { name: "Listings sync", k: "7d20", scope: "generate", day: 500, month: 3000, call: 300, used: "233 this month" },
      { name: "Website team", k: "09de", scope: "read-only", day: 0, month: 0, call: 0, used: "leads and embed only" },
      { name: "Zapier", k: "e113", scope: "send", day: 100, month: 1000, call: 10, used: "64 emails this month" },
    ],
    autoTopup: true,
    alerts: [true, true, true],
    leadsShown: 8,
    leadsTotal: 61,
    final: 28460,
  },
} as const satisfies Record<string, Plan>;

export const ORDER = ["free", "payg", "power"] as const;

/** 10-page examples from the old pricing page: $2.05 / $2.81 / $4.01. */
export function tenPageQuotes() {
  const agentWrites = P.discover + P.import + 10 * P.page + P.hostMonth;
  const standard = agentWrites + P.copyBasic + P.nearby;
  const premium = standard + 10 * P.premium + P.d3 + (P.copyPrem - P.copyBasic);
  return { agentWrites, standard, premium };
}

/** 25-page sample on mockup 00c: import + pages + PDF. */
export function sampleBookCredits(pages = 25) {
  return P.import + pages * P.page + P.pdf;
}
