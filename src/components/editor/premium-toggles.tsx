"use client";

import type { DraftStyle } from "@/lib/brochure-draft";

export const PREMIUM_ROWS: { key: keyof DraftStyle; label: string; detail: string }[] = [
  { key: "wide", label: "Wide format", detail: "Issuu-style landscape proportion for the open spread." },
  { key: "theater", label: "Theater mode", detail: "Dims the rounded middle panel to deep gallery black." },
  { key: "readingLight", label: "Reading light", detail: "Dimmed room with a warm lamp that follows your cursor." },
  { key: "chapters", label: "Story chapters", detail: "Slim editorial chapter ribbon above the book." },
  { key: "dragTurn", label: "Drag-to-turn", detail: "Drag across the page to turn it, following the pointer." },
  { key: "photoMotion", label: "Slow photo motion", detail: "Subtle slow zoom on the hero photos." },
  { key: "matchingPdf", label: "Matching Print PDF", detail: "1:1 print-shop-bleed trim and crop marks around the spread." },
];

export function premiumOnCount(style: DraftStyle) {
  return PREMIUM_ROWS.filter((row) => Boolean(style[row.key])).length;
}

export function PremiumToggles({
  style,
  onChange,
}: {
  style: DraftStyle;
  onChange: (style: DraftStyle) => void;
}) {
  const on = premiumOnCount(style);
  return (
    <div>
      <div className="mt-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2.5 py-2.5 text-[11.5px] leading-[1.45] text-[var(--studio-text-secondary)]">
        <b className="block text-[12.5px] font-semibold text-[var(--studio-text)]">Standard on every new brochure</b>
        All 7 viewer features are included for every brochure Folio makes — not an add-on and no extra credits. Switch any off if you prefer.
      </div>
      <div className="flex items-center justify-between pt-2.5">
        <div className="text-[12.5px] font-semibold text-[var(--studio-text)]">Viewer features</div>
        <span className="text-[11.5px] text-[var(--studio-text-muted)]">{on} of 7 on</span>
      </div>
      {PREMIUM_ROWS.map((row, index) => {
        const checked = Boolean(style[row.key]);
        return (
          <div key={row.key} className="grid grid-cols-[1fr_auto] items-center gap-2.5 border-b border-[var(--border-subtle)] py-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--studio-text)]">
                <em className="not-italic text-[10px] tabular-nums text-[var(--studio-text-muted)]">{String(index + 1).padStart(2, "0")}</em>
                {row.label}
              </div>
              <div className="mt-0.5 text-[11.5px] leading-[1.4] text-[var(--studio-text-muted)]">{row.detail}</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={checked}
              aria-label={row.label}
              className={`relative h-5 w-[34px] shrink-0 rounded-full border border-[var(--border-subtle)] ${checked ? "bg-[#22C55E]" : "bg-[#2E2E34]"}`}
              onClick={() => onChange({ ...style, [row.key]: !checked })}
            >
              <span className={`absolute left-0.5 top-0.5 size-3.5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,.4)] transition-transform ${checked ? "translate-x-[16px]" : ""}`} />
            </button>
          </div>
        );
      })}
      <p className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2.5 py-2.5 text-[11.5px] leading-[1.45] text-[var(--studio-text-secondary)]">
        These buyer-facing viewer features are standard on every new brochure and appear on the published /b/ flipbook. Toggle them here to preview exactly what buyers see.
      </p>
    </div>
  );
}
