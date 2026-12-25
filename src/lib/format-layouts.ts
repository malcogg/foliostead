import type { BookFormat } from "./brochure-formats";

export type FoldSide = "outside" | "inside";

export type FormatLayout = {
  id: BookFormat;
  label: string;
  spec: string;
  w: number;
  h: number;
  ratios: number[];
  ratioLabels: string[];
  valleys: number[];
  sideLabels: [string, string];
  grid: boolean;
};

export const BLEED_IN = 0.125;
export const SAFE_IN = 0.25;
export const BLEED_PX = 12;
export const SAFE_PX = 24;

export const FORMAT_LAYOUTS: Record<BookFormat, FormatLayout> = {
  flipbook: {
    id: "flipbook",
    label: "Flipbook · 2-page open spread",
    spec: "17″ × 11″ open",
    w: 1632,
    h: 1056,
    ratios: [50, 50],
    ratioLabels: ["50% · Left page", "50% · Right page"],
    valleys: [],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  single: {
    id: "single",
    label: "Single page · Property feature sheet",
    spec: "8.5″ × 11″ · 1 page",
    w: 816,
    h: 1056,
    ratios: [100],
    ratioLabels: ["100% · Feature sheet"],
    valleys: [],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  trifold: {
    id: "trifold",
    label: "Letter tri-fold",
    spec: "11″ × 8.5″ · 3 panels · 0.125″ bleed",
    w: 1320,
    h: 1020,
    ratios: [33.52, 33.52, 32.95],
    ratioLabels: ["33.5% · 3.69″", "33.5% · 3.69″", "33.0% · 3.63″"],
    valleys: [],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  gatefold: {
    id: "gatefold",
    label: "Gatefold",
    spec: "17″ × 11″ · 25% / 50% / 25% doors · 0.125″ bleed",
    w: 1530,
    h: 990,
    ratios: [25, 50, 25],
    ratioLabels: ["25% · Left door", "50% · Center", "25% · Right door"],
    valleys: [],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  "double-gatefold": {
    id: "double-gatefold",
    label: "Double gatefold",
    spec: "20″ × 9″ · 4 panels · 0.125″ bleed",
    w: 1600,
    h: 760,
    ratios: [24, 26, 26, 24],
    ratioLabels: ["24% · Outer L", "26% · Inner L", "26% · Inner R", "24% · Outer R"],
    valleys: [],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  accordion: {
    id: "accordion",
    label: "Accordion (Z-fold)",
    spec: "14″ × 8.5″ · 4 equal panels · 0.125″ bleed",
    w: 1520,
    h: 920,
    ratios: [25, 25, 25, 25],
    ratioLabels: ["25% · Panel 1", "25% · Panel 2", "25% · Panel 3", "25% · Panel 4"],
    valleys: [1],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  "double-parallel": {
    id: "double-parallel",
    label: "Double parallel",
    spec: "14″ × 8.5″ · 4 sequential panels · 0.125″ bleed",
    w: 1520,
    h: 920,
    ratios: [25, 25, 25, 25],
    ratioLabels: ["25% · Panel 1", "25% · Panel 2", "25% · Panel 3", "25% · Panel 4"],
    valleys: [],
    sideLabels: ["Outside", "Inside"],
    grid: false,
  },
  french: {
    id: "french",
    label: "French fold",
    spec: "11″ × 8.5″ · 2×2 quadrants · 0.125″ bleed",
    w: 1320,
    h: 1020,
    ratios: [50, 50],
    ratioLabels: ["50% · Left quadrants (Q1 / Q3)", "50% · Right quadrants (Q2 / Q4)"],
    valleys: [],
    sideLabels: ["Outside (2×2)", "Inside (Poster)"],
    grid: true,
  },
};

export function formatLayout(format: BookFormat) {
  return FORMAT_LAYOUTS[format];
}

export function creasePercents(layout: FormatLayout) {
  if (layout.grid) return [50];
  const total = layout.ratios.reduce((sum, value) => sum + value, 0) || 1;
  const marks: number[] = [];
  let acc = 0;
  layout.ratios.forEach((ratio, index) => {
    acc += ratio;
    if (index < layout.ratios.length - 1) marks.push((acc / total) * 100);
  });
  return marks;
}

export function fitScale(availW: number, availH: number, w: number, h: number) {
  if (w <= 0 || h <= 0) return 1;
  return Math.min(availW / w, availH / h);
}
