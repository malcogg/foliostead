export const BOOK_FORMATS = [
  { id: "flipbook", label: "Multi-page 3D Flipbook" },
  { id: "trifold", label: "Letter tri-fold" },
  { id: "gatefold", label: "Gatefold" },
  { id: "double-gatefold", label: "Double gatefold" },
  { id: "accordion", label: "Accordion (Z)" },
  { id: "double-parallel", label: "Double parallel" },
  { id: "french", label: "French fold" },
] as const;

export type BookFormat = (typeof BOOK_FORMATS)[number]["id"];

const FORMAT_IDS = new Set<string>(BOOK_FORMATS.map((item) => item.id));

export function isBookFormat(value: unknown): value is BookFormat {
  return typeof value === "string" && FORMAT_IDS.has(value);
}

export function readBookFormat(value: unknown): BookFormat {
  return isBookFormat(value) ? value : "flipbook";
}

export function formatLabel(format: BookFormat) {
  return BOOK_FORMATS.find((item) => item.id === format)?.label ?? "Multi-page 3D Flipbook";
}

/** Panel count on one printed sheet. Extra pages continue on the next sheet. */
export function formatPanelCount(format: BookFormat) {
  if (format === "trifold" || format === "gatefold") return 3;
  if (format === "double-gatefold") return 5;
  if (format === "accordion" || format === "double-parallel" || format === "french") return 4;
  return 0;
}
