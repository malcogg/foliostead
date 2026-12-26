"use client";

import { BOOK_DESIGNS, tokensForStyle, type BookDesign } from "@/lib/brochure-designs";
import type { DraftStyle } from "@/lib/brochure-draft";
import type { PageLayout } from "@/lib/editor-pages";
import { pickerPackId, stylePack } from "@/lib/style-packs";
import { cn } from "@/lib/cn";

const accentNames: Record<string, string> = {
  "#B08D4C": "gold",
  "#FF5A1F": "orange",
  "#101B3A": "navy",
  "#6B4F2A": "umber",
  "#2F5D50": "green",
  "#B85D3B": "clay",
  "#4A5D4E": "forest",
  "#B5945B": "brass",
};

function accentLabel(accent: string) {
  return accentNames[accent.trim().toUpperCase()] ?? "";
}

const layouts: { id: PageLayout; label: string; art: React.ReactNode }[] = [
  {
    id: "residence",
    label: "Residence",
    art: (
      <>
        <em className="absolute left-[10%] top-[12%] h-[3%] w-[22%] rounded-[1px] bg-[#B08D4C]" />
        <i className="absolute left-[10%] top-[22%] h-[6%] w-[70%] rounded-[1px] bg-[#101B3A] opacity-85" />
        <i className="absolute left-[10%] top-[31%] h-[6%] w-[55%] rounded-[1px] bg-[#101B3A] opacity-85" />
        <u className="absolute left-[10%] top-[70%] h-[2%] w-[80%] rounded-[1px] bg-[#C9C3B4] no-underline" />
      </>
    ),
  },
  {
    id: "bleed",
    label: "Full bleed",
    art: <u className="absolute inset-0 rounded-[4px] bg-[#8f9aa8] no-underline" />,
  },
  {
    id: "features",
    label: "Features",
    art: (
      <>
        <i className="absolute left-[10%] top-[12%] h-[6%] w-[60%] rounded-[1px] bg-[#101B3A] opacity-85" />
        <u className="absolute left-[10%] top-[30%] h-[22%] w-[22%] rounded-[1px] bg-[#C9C3B4] no-underline" />
        <u className="absolute left-[39%] top-[30%] h-[22%] w-[22%] rounded-[1px] bg-[#C9C3B4] no-underline" />
        <u className="absolute left-[68%] top-[30%] h-[22%] w-[22%] rounded-[1px] bg-[#C9C3B4] no-underline" />
        <u className="absolute left-[10%] top-[60%] h-[26%] w-[80%] rounded-[1px] bg-[#C9C3B4] no-underline" />
      </>
    ),
  },
  {
    id: "duo",
    label: "2-up",
    art: (
      <>
        <i className="absolute left-[10%] top-[12%] h-[6%] w-[60%] rounded-[1px] bg-[#101B3A] opacity-85" />
        <u className="absolute left-[10%] top-[28%] h-[60%] w-[37%] rounded-[1px] bg-[#C9C3B4] no-underline" />
        <u className="absolute left-[53%] top-[28%] h-[60%] w-[37%] rounded-[1px] bg-[#C9C3B4] no-underline" />
      </>
    ),
  },
];

export function InspectorStyle({
  design,
  pack,
  layout,
  chapter,
  paper,
  accent,
  heading,
  body,
  padX,
  onDesign,
  onLayout,
  onEditTheme,
  onPageCss,
}: {
  design: BookDesign;
  pack?: DraftStyle["pack"];
  layout: PageLayout;
  chapter: string;
  paper: string;
  accent: string;
  heading: string;
  body: string;
  padX: string;
  onDesign: (design: BookDesign) => void;
  onLayout: (layout: PageLayout) => void;
  onEditTheme: () => void;
  onPageCss: () => void;
}) {
  const selected = pickerPackId({ design, pack });
  const papers = BOOK_DESIGNS.map((item) => ({ id: item.id, color: stylePack(item.id).paper }));
  return (
    <div>
      <div className="flex items-center gap-1.5 py-3 text-[12.5px] font-semibold text-[var(--studio-text)]">Page style</div>
      <div className="grid min-h-9 grid-cols-[72px_minmax(0,1fr)] items-center gap-2">
        <label className="text-[12.5px] text-[var(--studio-text-secondary)]">Background</label>
        <div className="flex h-7 min-w-0 items-center gap-1.5 overflow-hidden rounded-[7px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2 text-[12.5px]">
          <span className="size-4 shrink-0 rounded-[4px] border border-[var(--border-strong)]" style={{ background: paper }} />
          <span className="shrink-0 tabular-nums">{paper}</span>
          <span className="ml-auto flex shrink-0 gap-1">
            {papers.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={`${item.id} paper`}
                className={cn("size-[16px] rounded-[4px] border border-[var(--border-strong)] text-[#111111]", selected === item.id && "shadow-[0_0_0_2px_var(--studio-solid-bg),0_0_0_3.5px_var(--studio-solid-ink)]")}
                style={{ background: item.color }}
                onClick={() => onDesign(item.id)}
              />
            ))}
          </span>
        </div>
      </div>
      <div className="grid min-h-9 grid-cols-[72px_minmax(0,1fr)] items-center gap-2">
        <label className="text-[12.5px] text-[var(--studio-text-secondary)]">Size</label>
        <div className="grid h-7 min-w-0 grid-cols-2 overflow-hidden rounded-[7px] border border-[var(--border-subtle)] bg-[var(--input-bg)] text-[12.5px]">
          <span className="flex items-center px-2">
            816 <span className="ml-auto text-[11.5px] text-[var(--studio-text-muted)]">w</span>
          </span>
          <span className="flex items-center border-l border-[var(--border-subtle)] px-2">
            1056 <span className="ml-auto text-[11.5px] text-[var(--studio-text-muted)]">h</span>
          </span>
        </div>
      </div>
      <div className="grid min-h-9 grid-cols-[72px_minmax(0,1fr)] items-center gap-2">
        <label className="text-[12.5px] text-[var(--studio-text-secondary)]">Margins</label>
        <div className="flex h-7 min-w-0 items-center rounded-[7px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2 text-[12.5px]">
          {padX.replace("px", "")}
          <span className="ml-auto text-[11.5px] text-[var(--studio-text-muted)]">px · sides</span>
        </div>
      </div>
      <div className="grid min-h-9 grid-cols-[72px_minmax(0,1fr)] items-center gap-2">
        <label className="text-[12.5px] text-[var(--studio-text-secondary)]">Typography</label>
        <div className="flex h-7 min-w-0 items-center gap-1.5 overflow-hidden rounded-[7px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2 text-[12.5px]">
          <span className="truncate text-[14px]" style={{ fontFamily: heading }}>
            {heading.split(",")[0]?.replaceAll('"', "")}
          </span>
          <span className="text-[var(--studio-text-muted)]">+</span>
          <span className="truncate">{body.split(",")[0]?.replaceAll('"', "")}</span>
        </div>
      </div>
      <div className="grid min-h-9 grid-cols-[72px_minmax(0,1fr)] items-center gap-2">
        <label className="text-[12.5px] text-[var(--studio-text-secondary)]">Accent</label>
        <div className="flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-[7px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2 text-[12.5px]">
          <span className="size-4 shrink-0 rounded-[4px] border border-[var(--border-strong)]" style={{ background: accent }} />
          <span className="min-w-0 truncate">{accent}</span>
          {accentLabel(accent) ? <span className="ml-auto shrink-0 text-[11.5px] text-[var(--studio-text-muted)]">{accentLabel(accent)}</span> : null}
        </div>
      </div>
      <div className="mt-2.5 border-t border-[var(--border-subtle)]">
        <div className="py-3 text-[12.5px] font-semibold text-[var(--studio-text)]">Layout · {chapter}</div>
        <div className="grid grid-cols-4 gap-1.5">
          {layouts.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              className={cn(
                "flex flex-col items-stretch gap-1 rounded-[9px] border bg-[var(--bg-elevated)] px-1.5 pb-1.5 pt-1.5 text-[10.5px] text-[var(--studio-text-secondary)]",
                layout === item.id ? "border-[var(--studio-text)] text-[var(--studio-text)]" : "border-[var(--border-subtle)]",
              )}
              onClick={() => onLayout(item.id)}
            >
              <span className="relative aspect-[17/22] overflow-hidden rounded-[4px] bg-[#FBFAF7]">{item.art}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2.5 border-t border-[var(--border-subtle)]">
        <div className="py-3 text-[12.5px] font-semibold text-[var(--studio-text)]">Design</div>
        <div className="grid grid-cols-2 gap-1.5">
          {BOOK_DESIGNS.map((item) => {
            const tokens = tokensForStyle({ design: item.id, pack: item.id });
            return (
              <button
                key={item.id}
                type="button"
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-[8px] border bg-[var(--bg-elevated)] px-2 text-[12px] text-[var(--studio-text-secondary)]",
                  selected === item.id ? "border-[var(--studio-text)] text-[var(--studio-text)]" : "border-[var(--border-subtle)]",
                )}
                onClick={() => onDesign(item.id)}
              >
                <i className="size-3 rounded-full border border-[var(--border-strong)]" style={{ background: tokens.accent }} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="-mx-3.5 mt-3.5 flex items-center justify-between border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-[12.5px] text-[var(--studio-text-secondary)]">
        <button type="button" className="hover:text-[var(--studio-text)]" onClick={onEditTheme}>
          Edit theme
        </button>
        <button type="button" className="flex items-center gap-1.5 hover:text-[var(--studio-text)]" onClick={onPageCss} aria-label="Flagship stylesheet">
          Page CSS{" "}
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="m9 8-4 4 4 4m6-8 4 4-4 4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
