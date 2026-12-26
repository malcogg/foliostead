"use client";

import { PanelRightClose } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import type { BrochureDraft, DraftStyle } from "@/lib/brochure-draft";
import { tokensForStyle, type BookDesign } from "@/lib/brochure-designs";
import type { EditorPage, PageLayout } from "@/lib/editor-pages";
import { cn } from "@/lib/cn";
import { InspectorStyle } from "./inspector-style";
import { PhotoLibrary, type LibraryPhoto } from "./photo-library";
import { PremiumToggles } from "./premium-toggles";

export type InspectorTab = "style" | "photos" | "premium";

export function StudioInspector({
  open,
  tab,
  onTab,
  onClose,
  page,
  draft,
  photos,
  slotLabel,
  slotSrc,
  onPickPhoto,
  onUpload,
  onDrop,
  onDesign,
  onLayout,
  onStyle,
  onEditTheme,
  onPageCss,
}: {
  open: boolean;
  tab: InspectorTab;
  onTab: (tab: InspectorTab) => void;
  onClose: () => void;
  page: EditorPage;
  draft: BrochureDraft;
  photos: LibraryPhoto[];
  slotLabel: string;
  slotSrc?: string;
  onPickPhoto: (photo: LibraryPhoto) => void;
  onUpload: () => void;
  onDrop: () => void;
  onDesign: (design: BookDesign) => void;
  onLayout: (layout: PageLayout) => void;
  onStyle: (style: DraftStyle) => void;
  onEditTheme: () => void;
  onPageCss: () => void;
}) {
  const tokens = tokensForStyle(draft.style);
  return (
    <aside
      className={cn(
        "absolute bottom-3 right-3 top-3 z-[32] flex w-[284px] flex-col overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--studio-text)] shadow-[0_24px_50px_-22px_rgba(0,0,0,.55),0_2px_8px_rgba(0,0,0,.18)] transition-[transform,opacity] duration-300",
        open ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-[calc(100%+20px)] opacity-0",
      )}
      aria-label="Inspector"
      aria-hidden={!open}
    >
      <div className="flex items-center gap-2 px-2.5 pb-2 pt-2.5">
        <div className="flex flex-1 gap-0.5 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--studio-hover)] p-[3px]" role="tablist">
          {(
            [
              ["style", "Style", "Style"],
              ["photos", "Photos", "Photos"],
              ["premium", "Premium", "Premium · Standard"],
            ] as const
          ).map(([id, label, name]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-label={name}
              aria-selected={tab === id}
              className={cn("h-[26px] min-w-0 flex-1 whitespace-nowrap rounded-[7px] px-1.5 text-[12px] font-medium", tab === id ? "bg-[var(--bg-elevated)] text-[var(--studio-text)] shadow-[0_1px_2px_rgba(0,0,0,.15)]" : "text-[var(--studio-text-secondary)]")}
              onClick={() => onTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <Tooltip label="Collapse inspector" side="left">
          <button type="button" aria-label="Collapse inspector" className="grid size-7 place-items-center rounded-[8px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]" onClick={onClose}>
            <PanelRightClose aria-hidden size={15} strokeWidth={1.8} />
          </button>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-3.5 pb-4">
        {tab === "style" ? (
          <InspectorStyle
            design={draft.style.design}
            pack={draft.style.pack}
            layout={page.layout}
            chapter={page.headerMid.text || page.heading.text || "Page"}
            paper={tokens.paper}
            accent={tokens.accent}
            heading={tokens.heading}
            body={tokens.body}
            padX={tokens.padX}
            onDesign={onDesign}
            onLayout={onLayout}
            onEditTheme={onEditTheme}
            onPageCss={onPageCss}
          />
        ) : null}
        {tab === "photos" ? (
          <PhotoLibrary photos={photos} slotLabel={slotLabel} slotSrc={slotSrc} onPick={onPickPhoto} onUpload={onUpload} onDrop={onDrop} />
        ) : null}
        {tab === "premium" ? <PremiumToggles style={draft.style} onChange={onStyle} /> : null}
      </div>
    </aside>
  );
}
