import { createElement } from "react";
import { FormatView } from "@/components/brochure/format-view";
import type { BrochureDraft } from "./brochure-draft";
import { brochureDocument } from "./brochure-document";
import type { BookFormat } from "./brochure-formats";
import type { FoldSide } from "./format-layouts";
import { renderFlagshipHtml } from "./render-flagship-html";
import type { EditorPage } from "./editor-pages";

export function formatSheetHtml(
  draft: BrochureDraft,
  pages: EditorPage[],
  format: BookFormat,
  side: FoldSide = "outside",
  device: "desktop" | "mobile" = "desktop",
) {
  return renderFlagshipHtml(
    createElement(FormatView, {
      format,
      doc: brochureDocument(draft, pages),
      side,
      device,
    }),
  );
}
