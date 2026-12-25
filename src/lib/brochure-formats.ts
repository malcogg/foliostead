export const BOOK_FORMATS = [
  { id: "flipbook", label: "Multi-page 3D Flipbook", preview: "Buyers turn portrait pages on a phone or desktop, then open the same book as a live link." },
  { id: "single", label: "Single page", preview: "An 8.5 × 11 inch feature sheet on desktop, and a native 390px page on a phone." },
  { id: "trifold", label: "Letter tri-fold", preview: "A letter sheet with two folds that opens into three panels a buyer can hold." },
  { id: "gatefold", label: "Gatefold", preview: "Two outer panels swing open to a wide center spread." },
  { id: "double-gatefold", label: "Double gatefold", preview: "Four outer panels open onto a wide interior story." },
  { id: "accordion", label: "Accordion (Z)", preview: "A zigzag fold that opens panel by panel like a short brochure walk." },
  { id: "double-parallel", label: "Double parallel", preview: "Two parallel folds that open into four even panels." },
  { id: "french", label: "French fold", preview: "A sheet folded in half both ways, opening as a four-panel card." },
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

export function isFoldFormat(format: BookFormat) {
  return format !== "flipbook" && format !== "single";
}

/** Panel count on one printed sheet. Extra pages continue on the next sheet. */
export function formatPanelCount(format: BookFormat) {
  if (format === "trifold" || format === "gatefold") return 3;
  if (format === "double-gatefold" || format === "accordion" || format === "double-parallel" || format === "french") return 4;
  return 0;
}
