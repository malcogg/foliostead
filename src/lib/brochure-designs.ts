import {
  STYLE_PACKS,
  resolveStylePack,
  stylePack,
  type StyleLookInput,
  type StylePackId,
} from "./style-packs";

export const LEGACY_DESIGNS = [
  { id: "editorial", label: "Classic" },
  { id: "minimal", label: "Modern Minimal" },
  { id: "heritage", label: "Heritage Estate" },
  { id: "coastal", label: "Coastal" },
] as const;

export const BOOK_DESIGNS = STYLE_PACKS;

export type LegacyDesign = (typeof LEGACY_DESIGNS)[number]["id"];
export type BookDesign = StylePackId | LegacyDesign;

const DESIGN_IDS = new Set<string>([...STYLE_PACKS.map((item) => item.id), ...LEGACY_DESIGNS.map((item) => item.id)]);

export function isBookDesign(value: unknown): value is BookDesign {
  return typeof value === "string" && DESIGN_IDS.has(value);
}

export function readBookDesign(value: unknown): BookDesign {
  if (value === "editorial") return "classic";
  return isBookDesign(value) ? value : "classic";
}

export function designLabel(design: BookDesign, pack?: StylePackId) {
  if (pack) return stylePack(pack).label;
  const resolved = resolveStylePack({ design });
  if (resolved) return stylePack(resolved).label;
  return LEGACY_DESIGNS.find((item) => item.id === design)?.label ?? "Classic";
}

export type DesignTokens = {
  paper: string;
  heading: string;
  body: string;
  small: string;
  rule: string;
  padX: string;
  padY: string;
  headingSize: string;
  tracking: string;
  radius: string;
  ink: string;
  accent: string;
  dark: string;
  headingWeight: number;
  scale: number;
  ruleWidth: string;
  numeral: string;
  mono: string;
};

function fromPack(id: StylePackId): DesignTokens {
  const pack = stylePack(id);
  return {
    paper: pack.paper,
    heading: pack.heading,
    body: pack.body,
    small: pack.muted,
    rule: `${pack.ruleWidth} solid ${pack.rule}`,
    padX: pack.padX,
    padY: pack.padY,
    headingSize: pack.headingSize,
    tracking: pack.tracking,
    radius: pack.radius,
    ink: pack.ink,
    accent: pack.accent,
    dark: pack.dark,
    headingWeight: pack.headingWeight,
    scale: pack.scale,
    ruleWidth: pack.ruleWidth,
    numeral: pack.numeral,
    mono: pack.mono,
  };
}

const LEGACY_TOKENS: Record<Exclude<LegacyDesign, "editorial">, DesignTokens> = {
  minimal: {
    paper: "#FFFFFF",
    heading: 'Inter,-apple-system,"Segoe UI",sans-serif',
    body: 'Inter,-apple-system,"Segoe UI",sans-serif',
    small: "#3F4654",
    rule: "1px solid rgba(16,27,58,.10)",
    padX: "56px",
    padY: "36px",
    headingSize: "40px",
    tracking: ".12em",
    radius: "2px",
    ink: "#101B3A",
    accent: "#B08D4C",
    dark: "#101B3A",
    headingWeight: 400,
    scale: 1,
    ruleWidth: "1px",
    numeral: 'Inter,-apple-system,"Segoe UI",sans-serif',
    mono: '"IBM Plex Mono",ui-monospace,monospace',
  },
  heritage: {
    paper: "#F3EDE3",
    heading: 'Georgia,"Times New Roman",serif',
    body: 'Georgia,"Times New Roman",serif',
    small: "#3E4A45",
    rule: "2px solid rgba(16,27,58,.22)",
    padX: "56px",
    padY: "28px",
    headingSize: "42px",
    tracking: ".18em",
    radius: "0px",
    ink: "#101B3A",
    accent: "#B08D4C",
    dark: "#101B3A",
    headingWeight: 400,
    scale: 1,
    ruleWidth: "2px",
    numeral: 'Georgia,"Times New Roman",serif',
    mono: '"IBM Plex Mono",ui-monospace,monospace',
  },
  coastal: {
    paper: "#F4F7F6",
    heading: 'Inter,-apple-system,"Segoe UI",sans-serif',
    body: 'Inter,-apple-system,"Segoe UI",sans-serif',
    small: "#2F5D50",
    rule: "1px solid rgba(47,93,80,.22)",
    padX: "56px",
    padY: "32px",
    headingSize: "42px",
    tracking: ".16em",
    radius: "10px",
    ink: "#101B3A",
    accent: "#B08D4C",
    dark: "#101B3A",
    headingWeight: 400,
    scale: 1,
    ruleWidth: "1px",
    numeral: 'Inter,-apple-system,"Segoe UI",sans-serif',
    mono: '"IBM Plex Mono",ui-monospace,monospace',
  },
};

/** Type, paper, rules, and spacing. Pack looks own ink and accent; legacy books keep brand paint. */
export function designTokens(design: BookDesign, pack?: StylePackId): DesignTokens {
  const resolved = resolveStylePack({ design, pack });
  if (resolved) return fromPack(resolved);
  if (design === "minimal" || design === "coastal" || design === "heritage") return LEGACY_TOKENS[design];
  return fromPack("classic");
}

export function tokensForStyle(style: StyleLookInput): DesignTokens {
  return designTokens(readBookDesign(style.design), resolveStylePack(style) ?? undefined);
}

export function lookIdForStyle(style: StyleLookInput): string {
  return resolveStylePack(style) ?? readBookDesign(style.design);
}
