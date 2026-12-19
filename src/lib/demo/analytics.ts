/** Sample analytics for the keyless dashboard. Not Neon, and not a live view count. */

export const analyticsBooks = ["b1", "b2", "ball"] as const;
export type AnalyticsBook = (typeof analyticsBooks)[number];

export const analyticsRanges = ["7", "30", "90"] as const;
export type AnalyticsRange = (typeof analyticsRanges)[number];

export const analyticsBookLabels: Record<AnalyticsBook, string> = {
  b1: "#1008",
  b2: "A1A #122",
  ball: "All",
};

export type AnalyticsBar = { name: string; pct: number };

export type AnalyticsSpot = { name: string; time: string; photo: string };

export type SampleAnalytics = {
  views: string;
  avgTime: string;
  readToEnd: string;
  sharesPdfs: string;
  days: number[];
  peakDay: number;
  chapters: AnalyticsBar[];
  spots: AnalyticsSpot[];
  sources: AnalyticsBar[];
  devices: AnalyticsBar[];
  features: AnalyticsBar[];
};

const lakeDays = [30, 44, 38, 60, 52, 70, 48, 90, 84, 66, 72, 120, 96, 80];

const lake: SampleAnalytics = {
  views: "412",
  avgTime: "2 m 48 s",
  readToEnd: "36%",
  sharesPdfs: "27",
  days: lakeDays,
  peakDay: 11,
  chapters: [
    { name: "Cover", pct: 100 },
    { name: "Contents", pct: 92 },
    { name: "Arrival", pct: 88 },
    { name: "Residence", pct: 74 },
    { name: "Kitchen", pct: 63 },
    { name: "Primary", pct: 55 },
    { name: "Water", pct: 49 },
    { name: "Community", pct: 41 },
    { name: "Contact", pct: 36 },
  ],
  spots: [
    { name: "Water view", time: "0:41", photo: "/assets/listings/lake-shore-1008/water.webp" },
    { name: "Living room", time: "0:33", photo: "/assets/listings/lake-shore-1008/living.webp" },
    { name: "Lake Park Harbor Marina", time: "0:29", photo: "/assets/listings/lake-shore-1008/marina.webp" },
    { name: "Rooftop pool", time: "0:22", photo: "/assets/listings/lake-shore-1008/rooftop.webp" },
  ],
  sources: [
    { name: "Direct link", pct: 41 },
    { name: "Email", pct: 22 },
    { name: "QR", pct: 18 },
    { name: "Embed", pct: 12 },
    { name: "Social", pct: 7 },
  ],
  devices: [
    { name: "Phone", pct: 64 },
    { name: "Desktop", pct: 31 },
    { name: "Tablet", pct: 5 },
  ],
  features: [
    { name: "Theater", pct: 58 },
    { name: "Drag-to-turn", pct: 33 },
    { name: "Chapters", pct: 21 },
    { name: "360°", pct: 17 },
    { name: "PDF", pct: 9 },
  ],
};

const a1a: SampleAnalytics = {
  views: "186",
  avgTime: "2 m 11 s",
  readToEnd: "29%",
  sharesPdfs: "11",
  days: [18, 22, 16, 28, 24, 31, 20, 36, 33, 27, 29, 48, 40, 34],
  peakDay: 11,
  chapters: [
    { name: "Cover", pct: 100 },
    { name: "Contents", pct: 90 },
    { name: "Arrival", pct: 81 },
    { name: "Residence", pct: 68 },
    { name: "Kitchen", pct: 57 },
    { name: "Primary", pct: 49 },
    { name: "Water", pct: 42 },
    { name: "Community", pct: 35 },
    { name: "Contact", pct: 29 },
  ],
  spots: [
    { name: "Lake view", time: "0:36", photo: "/assets/listings/a1a-122/lake.webp" },
    { name: "Living room", time: "0:28", photo: "/assets/listings/a1a-122/living.webp" },
    { name: "Balcony", time: "0:24", photo: "/assets/listings/a1a-122/balcony.webp" },
    { name: "Kitchen", time: "0:19", photo: "/assets/listings/a1a-122/kitchen.webp" },
  ],
  sources: [
    { name: "Direct link", pct: 38 },
    { name: "Email", pct: 24 },
    { name: "QR", pct: 16 },
    { name: "Embed", pct: 14 },
    { name: "Social", pct: 8 },
  ],
  devices: [
    { name: "Phone", pct: 61 },
    { name: "Desktop", pct: 33 },
    { name: "Tablet", pct: 6 },
  ],
  features: [
    { name: "Theater", pct: 51 },
    { name: "Drag-to-turn", pct: 30 },
    { name: "Chapters", pct: 19 },
    { name: "360°", pct: 14 },
    { name: "PDF", pct: 8 },
  ],
};

function scaleCount(value: string, factor: number) {
  const n = Number(value.replaceAll(",", ""));
  if (!Number.isFinite(n)) return value;
  return Math.round(n * factor).toLocaleString("en-US");
}

function forRange(base: SampleAnalytics, range: AnalyticsRange): SampleAnalytics {
  if (range === "7") return base;
  const factor = range === "30" ? 3.4 : 8.1;
  return {
    ...base,
    views: scaleCount(base.views, factor),
    sharesPdfs: scaleCount(base.sharesPdfs, factor),
    days: base.days.map((height) => Math.min(120, Math.round(height * (range === "30" ? 0.72 : 0.55)))),
  };
}

function combine(range: AnalyticsRange): SampleAnalytics {
  const left = forRange(lake, range);
  const right = forRange(a1a, range);
  return {
    views: scaleCount(String(Number(left.views.replaceAll(",", "")) + Number(right.views.replaceAll(",", ""))), 1),
    avgTime: "2 m 36 s",
    readToEnd: "34%",
    sharesPdfs: scaleCount(
      String(Number(left.sharesPdfs.replaceAll(",", "")) + Number(right.sharesPdfs.replaceAll(",", ""))),
      1,
    ),
    days: left.days.map((height, i) => Math.min(120, height + (right.days[i] ?? 0))),
    peakDay: 11,
    chapters: left.chapters.map((row, i) => ({
      name: row.name,
      pct: Math.round((row.pct + (right.chapters[i]?.pct ?? row.pct)) / 2),
    })),
    spots: left.spots,
    sources: left.sources,
    devices: left.devices,
    features: left.features,
  };
}

export function sampleAnalytics(book: AnalyticsBook, range: AnalyticsRange): SampleAnalytics {
  if (book === "b2") return forRange(a1a, range);
  if (book === "ball") return combine(range);
  return forRange(lake, range);
}
