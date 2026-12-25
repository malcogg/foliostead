"use client";

import { Image as ImageIcon, Settings, Sparkles, Type } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import type { BrochureDraft, DraftStyle } from "@/lib/brochure-draft";
import type { BookDesign } from "@/lib/brochure-designs";
import type { BookFormat } from "@/lib/brochure-formats";
import type { EditorPage } from "@/lib/editor-pages";
import { AskFolioPanel } from "./ask-folio-panel";
import { FormatPicker } from "./format-picker";
import { PhotoLibrary, type LibraryPhoto } from "./photo-library";
import { PremiumToggles } from "./premium-toggles";

export type InspectorTab = "folio" | "copy" | "photos" | "settings";

export function StudioInspector({
  open,
  tab,
  onTab,
  onClose,
  page,
  draft,
  photos,
  canUndo,
  onAsk,
  onUndo,
  onPickPhoto,
  onFormat,
  onDesign,
  onStyle,
  onStatus,
}: {
  open: boolean;
  tab: InspectorTab;
  onTab: (tab: InspectorTab) => void;
  onClose: () => void;
  page: EditorPage;
  draft: BrochureDraft;
  photos: LibraryPhoto[];
  canUndo: boolean;
  onAsk: (prompt: string) => void;
  onUndo: () => void;
  onPickPhoto: (photo: LibraryPhoto) => void;
  onFormat: (format: BookFormat) => void;
  onDesign: (design: BookDesign) => void;
  onStyle: (style: DraftStyle) => void;
  onStatus: (status: BrochureDraft["status"]) => void;
}) {
  return (
    <div className="flex h-full shrink-0">
      <div className="flex w-[54px] flex-col items-center gap-1 border-l border-white/10 bg-[#141518] py-2.5">
        {(
          [
            ["folio", "Ask Folio", Sparkles],
            ["copy", "Copy", Type],
            ["photos", "Photos", ImageIcon],
            ["settings", "Settings", Settings],
          ] as const
        ).map(([id, label, Icon]) => (
          <IconButton
            key={id}
            label={label}
            side="left"
            pressed={open && tab === id}
            className="text-white/80 hover:bg-white/10 hover:text-white"
            onClick={() => {
              if (open && tab === id) onClose();
              else onTab(id);
            }}
          >
            <Icon aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
        ))}
      </div>
      {open ? (
        <aside className="flex w-[280px] flex-col overflow-hidden border-l border-white/10 bg-[#141518] text-white" aria-label="Inspector">
          {tab === "folio" ? (
            <AskFolioPanel open onClose={onClose} onAsk={onAsk} onUndo={onUndo} canUndo={canUndo} embedded />
          ) : null}
          {tab === "copy" ? (
            <div className="overflow-auto p-3 text-[13px]">
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">Copy</div>
              <p className="mt-2 font-serif text-[18px]">{page.heading.text || draft.streetAddress}</p>
              {page.body.map((slot) => (
                <p key={slot.text} className="mt-2 text-white/70">
                  {slot.text}
                </p>
              ))}
              <p className="mt-3 text-white/55">{[draft.facts.beds, draft.facts.baths, draft.facts.sqft].filter(Boolean).join(" · ")}</p>
            </div>
          ) : null}
          {tab === "photos" ? (
            <div className="overflow-auto p-3">
              <PhotoLibrary photos={photos} onPick={onPickPhoto} />
            </div>
          ) : null}
          {tab === "settings" ? (
            <div className="overflow-auto p-3">
              <FormatPicker format={draft.style.format} design={draft.style.design} onFormat={onFormat} onDesign={onDesign} />
              <div className="mt-4">
                <PremiumToggles style={draft.style} onChange={onStyle} />
              </div>
              <div className="mt-4 flex flex-col gap-1">
                {(["draft", "live", "archived"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`rounded-lg px-2 py-2 text-left text-[13px] ${draft.status === status ? "bg-white/10 font-bold" : ""}`}
                    onClick={() => onStatus(status)}
                  >
                    {status === "live" ? "Live" : status === "archived" ? "Archived" : "Draft"}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
