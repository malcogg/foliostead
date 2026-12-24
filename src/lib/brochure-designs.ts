export const BOOK_DESIGNS = [
  { id: "editorial", label: "Editorial Classic" },
  { id: "minimal", label: "Modern Minimal" },
  { id: "heritage", label: "Heritage Estate" },
  { id: "coastal", label: "Coastal" },
] as const;

export type BookDesign = (typeof BOOK_DESIGNS)[number]["id"];

const DESIGN_IDS = new Set<string>(BOOK_DESIGNS.map((item) => item.id));

export function isBookDesign(value: unknown): value is BookDesign {
  return typeof value === "string" && DESIGN_IDS.has(value);
}

export function readBookDesign(value: unknown): BookDesign {
  return isBookDesign(value) ? value : "editorial";
}

export function designLabel(design: BookDesign) {
  return BOOK_DESIGNS.find((item) => item.id === design)?.label ?? "Editorial Classic";
}

export type DesignTokens = {
  paper: string;
  heading: string;
  body: string;
  rule: string;
  padX: string;
  padY: string;
  headingSize: string;
  tracking: string;
};

/** Type, paper, rules, and spacing. Brand ink / accent / muted still paint the slots. */
export function designTokens(design: BookDesign): DesignTokens {
  if (design === "minimal") {
    return {
      paper: "#FFFFFF",
      heading: 'Inter,-apple-system,"Segoe UI",sans-serif',
      body: 'Inter,-apple-system,"Segoe UI",sans-serif',
      rule: "1px solid rgba(16,27,58,.10)",
      padX: "56px",
      padY: "48px",
      headingSize: "42px",
      tracking: ".12em",
    };
  }
  if (design === "heritage") {
    return {
      paper: "#F3EDE3",
      heading: "Georgia,\"Times New Roman\",serif",
      body: "Georgia,\"Times New Roman\",serif",
      rule: "2px solid rgba(16,27,58,.22)",
      padX: "44px",
      padY: "36px",
      headingSize: "44px",
      tracking: ".18em",
    };
  }
  if (design === "coastal") {
    return {
      paper: "#F4F7F6",
      heading: 'Inter,-apple-system,"Segoe UI",sans-serif',
      body: 'Inter,-apple-system,"Segoe UI",sans-serif',
      rule: "1px solid rgba(47,93,80,.18)",
      padX: "52px",
      padY: "44px",
      headingSize: "44px",
      tracking: ".16em",
    };
  }
  return {
    paper: "#FAF8F3",
    heading: "Georgia,\"Times New Roman\",serif",
    body: 'Inter,-apple-system,"Segoe UI",sans-serif',
    rule: "1px solid rgba(16,27,58,.14)",
    padX: "48px",
    padY: "40px",
    headingSize: "46px",
    tracking: ".2em",
  };
}
