"use client";

import { Sparkles, Undo2, X } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { useToast } from "@/components/ui/toast";

export function AskFolioPanel({
  open,
  onClose,
  onAsk,
  onUndo,
  canUndo,
  embedded = false,
}: {
  open: boolean;
  onClose: () => void;
  onAsk: (prompt: string) => void;
  onUndo: () => void;
  canUndo: boolean;
  embedded?: boolean;
}) {
  const toast = useToast();
  const [prompt, setPrompt] = useState("");
  if (!open) return null;
  return (
    <aside className={embedded ? "flex min-h-0 flex-1 flex-col bg-[#141518] text-white" : "flex w-[280px] shrink-0 flex-col border-l border-white/10 bg-[#141518] text-white max-[980px]:hidden"} aria-label="Ask Folio">
      <div className="flex h-12 items-center gap-2 px-3">
        <Sparkles aria-hidden size={15} />
        <b className="text-[13px]">Ask Folio</b>
        <span className="flex-1" />
        <IconButton label="Undo last Folio edit" className="text-white hover:bg-white/10 hover:text-white" onClick={onUndo} disabled={!canUndo}>
          <Undo2 aria-hidden size={16} strokeWidth={1.8} />
        </IconButton>
        <IconButton label="Close Ask Folio" className="text-white hover:bg-white/10 hover:text-white" onClick={onClose}>
          <X aria-hidden size={16} strokeWidth={1.8} />
        </IconButton>
      </div>
      <div className="flex-1 overflow-auto px-3 text-[12.5px] text-white/70">
        Folio previews a local edit. Undo restores the previous pages.
      </div>
      <form
        className="border-t border-white/10 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          const next = prompt.trim();
          if (!next) {
            toast("Write a Folio request first.");
            return;
          }
          onAsk(next);
          setPrompt("");
        }}
      >
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={3}
          aria-label="Ask Folio"
          placeholder="Ask Folio to edit this brochure…"
          className="w-full resize-none rounded-[10px] border border-white/15 bg-white/5 px-3 py-2 text-[13px] text-white outline-none"
        />
        <button type="submit" className="mt-2 h-8 rounded-full bg-accent px-3 text-[12.5px] font-semibold text-white">
          Ask Folio
        </button>
      </form>
    </aside>
  );
}
