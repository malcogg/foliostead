import type { BrochureDocument } from "@/lib/brochure-document";
import type { BookFormat } from "@/lib/brochure-formats";
import type { FoldSide } from "@/lib/format-layouts";
import { AccordionSheet } from "./accordion-sheet";
import { DoubleGatefoldSheet } from "./double-gatefold-sheet";
import { DoubleParallelSheet } from "./double-parallel-sheet";
import { FrenchFoldSheet } from "./french-fold-sheet";
import { GatefoldSheet } from "./gatefold-sheet";
import { SinglePageDesktop } from "./single-page-desktop";
import { SinglePageMobile } from "./single-page-mobile";
import { TrifoldSheet } from "./trifold-sheet";

export function FormatView({
  format,
  doc,
  side = "outside",
  device = "desktop",
  onSelect,
}: {
  format: BookFormat;
  doc: BrochureDocument;
  side?: FoldSide;
  device?: "desktop" | "mobile";
  onSelect?: (kind: string, node: HTMLElement) => void;
}) {
  if (format === "single") return device === "mobile" ? <SinglePageMobile doc={doc} onSelect={onSelect} /> : <SinglePageDesktop doc={doc} />;
  if (format === "trifold") return <TrifoldSheet doc={doc} side={side} />;
  if (format === "gatefold") return <GatefoldSheet doc={doc} side={side} />;
  if (format === "double-gatefold") return <DoubleGatefoldSheet doc={doc} side={side} />;
  if (format === "accordion") return <AccordionSheet doc={doc} side={side} />;
  if (format === "double-parallel") return <DoubleParallelSheet doc={doc} side={side} />;
  if (format === "french") return <FrenchFoldSheet doc={doc} side={side} />;
  return null;
}
