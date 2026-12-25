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
  small: string;
  rule: string;
  padX: string;
  padY: string;
  headingSize: string;
  tracking: string;
  radius: string;
};

/** Type, paper, rules, and spacing. Brand ink / accent / muted still paint the slots. */
export function designTokens(design: BookDesign): DesignTokens {
  if (design === "minimal") {
    return {
      paper: "#FFFFFF",
      heading: 'Inter,-apple-system,"Segoe UI",sans-serif',
      body: 'Inter,-apple-system,"Segoe UI",sans-serif',
      small: "#3F4654",
      rule: "1px solid rgba(16,27,58,.10)",
      padX: "52px",
      padY: "36px",
      headingSize: "40px",
      tracking: ".12em",
      radius: "2px",
    };
  }
  if (design === "heritage") {
    return {
      paper: "#F3EDE3",
      heading: "Georgia,\"Times New Roman\",serif",
      body: "Georgia,\"Times New Roman\",serif",
      small: "#3E4A45",
      rule: "2px solid rgba(16,27,58,.22)",
      padX: "40px",
      padY: "28px",
      headingSize: "42px",
      tracking: ".18em",
      radius: "0px",
    };
  }
  if (design === "coastal") {
    return {
      paper: "#F4F7F6",
      heading: 'Inter,-apple-system,"Segoe UI",sans-serif',
      body: 'Inter,-apple-system,"Segoe UI",sans-serif',
      small: "#2F5D50",
      rule: "1px solid rgba(47,93,80,.22)",
      padX: "44px",
      padY: "32px",
      headingSize: "42px",
      tracking: ".16em",
      radius: "10px",
    };
  }
  return {
    paper: "#FAF8F3",
    heading: "Georgia,\"Times New Roman\",serif",
    body: 'Inter,-apple-system,"Segoe UI",sans-serif',
    small: "#3D4454",
    rule: "1px solid rgba(16,27,58,.14)",
    padX: "44px",
    padY: "32px",
    headingSize: "44px",
    tracking: ".2em",
    radius: "6px",
  };
}
