export const STYLE_PACKS = [
  { id: "classic", label: "Classic" },
  { id: "flagship", label: "Flagship" },
  { id: "forma", label: "Forma" },
  { id: "gallery", label: "Gallery" },
  { id: "heritage", label: "Heritage" },
] as const;

export type StylePackId = (typeof STYLE_PACKS)[number]["id"];

export type StylePack = {
  id: StylePackId;
  label: string;
  paper: string;
  paperAlt: string;
  ink: string;
  muted: string;
  accent: string;
  rule: string;
  dark: string;
  heading: string;
  numeral: string;
  body: string;
  mono: string;
  headingWeight: number;
  tracking: string;
  scale: number;
  ruleWidth: string;
  padX: string;
  padY: string;
  radius: string;
  headingSize: string;
  vellumBg: string;
  vellumStroke: string;
  vellumMajor: string;
  voice: string;
  density: string;
  grammar: string;
};

const PACK_IDS = new Set<string>(STYLE_PACKS.map((item) => item.id));

export function isStylePackId(value: unknown): value is StylePackId {
  return typeof value === "string" && PACK_IDS.has(value);
}

export function readStylePack(value: unknown): StylePackId | undefined {
  return isStylePackId(value) ? value : undefined;
}

/** Classic keeps today’s editorial paper, type, and spacing. */
const CLASSIC: StylePack = {
  id: "classic",
  label: "Classic",
  paper: "#FBFAF7",
  paperAlt: "#F3EFE6",
  ink: "#101B3A",
  muted: "#5E6B66",
  accent: "#B08D4C",
  rule: "#DCD8CC",
  dark: "#101B3A",
  heading: "Fraunces,Georgia,serif",
  numeral: "Fraunces,Georgia,serif",
  body: '"DM Sans",system-ui,sans-serif',
  mono: '"IBM Plex Mono",ui-monospace,monospace',
  headingWeight: 400,
  tracking: ".14em",
  scale: 1,
  ruleWidth: "1px",
  padX: "56px",
  padY: "34px",
  radius: "6px",
  headingSize: "42px",
  vellumBg: "rgba(251,250,247,0.80)",
  vellumStroke: "rgba(16,27,58,0.28)",
  vellumMajor: "rgba(16,27,58,0.62)",
  voice: "Calm Flagship editorial. Specific architectural headings, two-sentence body when facts allow.",
  density: "Standard magazine density with 56px side margins.",
  grammar: "Alternate full-bleed plates with quiet interior pages. Gold hairlines, Fraunces headings, DM Sans body.",
};

const FLAGSHIP: StylePack = {
  id: "flagship",
  label: "Flagship",
  paper: "#FBFAF7",
  paperAlt: "#F3EFE6",
  ink: "#101B3A",
  muted: "#5E6B66",
  accent: "#B08D4C",
  rule: "#DCD8CC",
  dark: "#0F1830",
  heading: "Fraunces,Georgia,serif",
  numeral: "Fraunces,Georgia,serif",
  body: '"DM Sans",system-ui,sans-serif',
  mono: '"IBM Plex Mono",ui-monospace,monospace',
  headingWeight: 400,
  tracking: "-0.025em",
  scale: 1,
  ruleWidth: "1px",
  padX: "64px",
  padY: "56px",
  radius: "6px",
  headingSize: "42px",
  vellumBg: "rgba(251,250,247,0.80)",
  vellumStroke: "rgba(16,27,58,0.28)",
  vellumMajor: "rgba(16,27,58,0.62)",
  voice: "Architectural print poise. Headings stay specific and unhurried.",
  density: "64px horizontal and 56px vertical margins. Alternate full-bleed plates with calm editorial pages.",
  grammar: "Fraunces 400 with tracking -0.025em, DM Sans body, IBM Plex Mono labels, 1px #DCD8CC hairlines.",
};

const FORMA: StylePack = {
  id: "forma",
  label: "Forma",
  paper: "#F7F4EF",
  paperAlt: "#EEE8DE",
  ink: "#141210",
  muted: "#6E655D",
  accent: "#B85D3B",
  rule: "#DDD5CA",
  dark: "#141210",
  heading: '"Playfair Display",Georgia,serif',
  numeral: "Syne,sans-serif",
  body: '"DM Sans",system-ui,sans-serif',
  mono: '"IBM Plex Mono",ui-monospace,monospace',
  headingWeight: 700,
  tracking: "-0.035em",
  scale: 1.07,
  ruleWidth: "1.5px",
  padX: "56px",
  padY: "52px",
  radius: "0px",
  headingSize: "45px",
  vellumBg: "rgba(247,244,239,0.82)",
  vellumStroke: "rgba(20,18,16,0.28)",
  vellumMajor: "rgba(20,18,16,0.68)",
  voice: "High-contrast architectural. Short, tight headlines.",
  density: "56px horizontal and 52px vertical margins. Oversized headlines and dramatic dark spreads.",
  grammar: "Playfair Display 700, Syne numerals, DM Sans body, 1.5px #DDD5CA rules, terracotta accent.",
};

const GALLERY: StylePack = {
  id: "gallery",
  label: "Gallery",
  paper: "#F4F4F1",
  paperAlt: "#ECECE7",
  ink: "#181A18",
  muted: "#6B6F6B",
  accent: "#4A5D4E",
  rule: "#D8DAD5",
  dark: "#181A18",
  heading: "Inter,-apple-system,sans-serif",
  numeral: "Inter,-apple-system,sans-serif",
  body: 'Inter,"DM Sans",sans-serif',
  mono: '"IBM Plex Mono",ui-monospace,monospace',
  headingWeight: 300,
  tracking: "-0.035em",
  scale: 0.94,
  ruleWidth: "0.75px",
  padX: "74px",
  padY: "62px",
  radius: "0px",
  headingSize: "39px",
  vellumBg: "rgba(244,244,241,0.82)",
  vellumStroke: "rgba(24,26,24,0.24)",
  vellumMajor: "rgba(24,26,24,0.58)",
  voice: "Quiet Swiss gallery monograph. Spare captions, no flourish.",
  density: "74px horizontal and 62px vertical margins. Generous whitespace.",
  grammar: "Inter 300 headings, Inter body, 0.75px #D8DAD5 hairlines, forest accent.",
};

const HERITAGE: StylePack = {
  id: "heritage",
  label: "Heritage",
  paper: "#F3EFE6",
  paperAlt: "#E9E2D4",
  ink: "#16241D",
  muted: "#5B665F",
  accent: "#B5945B",
  rule: "#D6CFC0",
  dark: "#13211A",
  heading: '"Cormorant Garamond",Georgia,serif',
  numeral: '"Cormorant Garamond",Georgia,serif',
  body: '"DM Sans",system-ui,sans-serif',
  mono: '"IBM Plex Mono",ui-monospace,monospace',
  headingWeight: 600,
  tracking: "-0.015em",
  scale: 1.08,
  ruleWidth: "1px",
  padX: "66px",
  padY: "56px",
  radius: "0px",
  headingSize: "45px",
  vellumBg: "rgba(243,239,230,0.80)",
  vellumStroke: "rgba(22,36,29,0.26)",
  vellumMajor: "rgba(22,36,29,0.65)",
  voice: "Heirloom parchment. Warm, measured sentences.",
  density: "66px horizontal and 56px vertical margins. Deep forest statement panels.",
  grammar: "Cormorant Garamond 600, DM Sans body, brass rules, translucent vellum street-map when a real photo exists.",
};

const PACKS: Record<StylePackId, StylePack> = {
  classic: CLASSIC,
  flagship: FLAGSHIP,
  forma: FORMA,
  gallery: GALLERY,
  heritage: HERITAGE,
};

export function stylePack(id: StylePackId): StylePack {
  return PACKS[id];
}

export type StyleLookInput = {
  design?: string;
  pack?: string;
};

/**
 * Active look for a stored style.
 * `pack` wins. Stored `editorial` is Classic. Stored `heritage` without a pack stays Estate.
 */
export function resolveStylePack(style: StyleLookInput): StylePackId | null {
  const pack = readStylePack(style.pack);
  if (pack) return pack;
  if (style.design === "classic" || style.design === "editorial" || !style.design) return "classic";
  if (style.design === "flagship" || style.design === "forma" || style.design === "gallery") return style.design;
  return null;
}

export function pickerPackId(style: StyleLookInput): StylePackId | null {
  return resolveStylePack(style);
}

export function packCssVars(pack: StylePack): Record<string, string> {
  return {
    "--bpaper": pack.paper,
    "--bpaper-alt": pack.paperAlt,
    "--bink": pack.ink,
    "--bmuted": pack.muted,
    "--baccent": pack.accent,
    "--brule": pack.rule,
    "--bpanel": pack.dark,
    "--bd": pack.heading,
    "--bn": pack.numeral,
    "--bt": pack.body,
    "--bm": pack.mono,
    "--bweight": String(pack.headingWeight),
    "--btrack": pack.tracking,
    "--bscale": String(pack.scale),
    "--brulew": pack.ruleWidth,
    "--bpadx": pack.padX,
    "--bpady": pack.padY,
    "--vellum-bg": pack.vellumBg,
    "--vellum-stroke": pack.vellumStroke,
    "--vellum-major": pack.vellumMajor,
  };
}
