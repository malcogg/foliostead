"use client";

import { ArrowUp, Clock, Paperclip, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/toast";

const suggestions = ["Tighten residence headline", "Add Nearby Places spread", "Switch right page to 2-up gallery"];

export function AskFolioPanel({
  open,
  onClose,
  onAsk,
  onUndo,
  canUndo,
  context,
  thinking = false,
  seedPrompt = "",
}: {
  open: boolean;
  onClose: () => void;
  onAsk: (prompt: string) => void;
  onUndo: () => void;
  canUndo: boolean;
  context: string;
  thinking?: boolean;
  seedPrompt?: string;
}) {
  const toast = useToast();
  const [prompt, setPrompt] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const rows = seedPrompt && !log.includes(seedPrompt) ? [seedPrompt, ...log] : log;
  if (!open) return null;
  return (
    <aside className="flex w-[340px] shrink-0 flex-col border-l border-white/[0.08] bg-[#0D0D0F] px-3.5 pb-3 text-white max-[768px]:hidden" aria-label="Ask Folio">
      <div className="flex h-11 items-center justify-between px-1">
        <div className="flex items-center gap-2 text-[13.5px] font-medium text-[#E8E8EA]">
          <Sparkles aria-hidden size={15} className="text-[#E8C98A]" />
          Ask Folio
          <span className="text-[11px] text-[#6E6E76]">Design Bible v1</span>
        </div>
        <div className="flex gap-0.5">
          <Tooltip label="Undo last Folio edit" side="bottom">
            <button type="button" aria-label="Undo last Folio edit" className="grid size-7 place-items-center rounded-[8px] text-[#A1A1A8] hover:bg-white/5 hover:text-white" onClick={onUndo} disabled={!canUndo}>
              <Clock aria-hidden size={15} strokeWidth={1.8} />
            </button>
          </Tooltip>
          <Tooltip label="Close" side="bottom">
            <button type="button" aria-label="Close Ask Folio" className="grid size-7 place-items-center rounded-[8px] text-[#A1A1A8] hover:bg-white/5 hover:text-white" onClick={onClose}>
              <X aria-hidden size={15} strokeWidth={1.9} />
            </button>
          </Tooltip>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-auto px-0.5 pb-5">
        <div className="flex flex-col gap-0.5">
          <div className="px-2 pb-1.5 text-[11.5px] text-[#6E6E76]">Suggested for this spread</div>
          {suggestions.map((item, index) => (
            <button
              key={item}
              type="button"
              className="flex items-center gap-2.5 rounded-[9px] px-2 py-2 text-left text-[13px] text-[#D4D4D8] hover:bg-white/5 hover:text-white"
              onClick={() => {
                onAsk(item);
                setLog((rows) => [...rows, item]);
              }}
            >
              <span className="grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-white/15 text-[10.5px] text-[#A1A1A8]">{index + 1}</span>
              {item}
            </button>
          ))}
        </div>
        {rows.map((item) => (
          <p key={item} className="self-end rounded-[12px] rounded-br-[4px] bg-[#26262A] px-3 py-2 text-[12.5px] text-[#F2F2F3]">
            {item}
          </p>
        ))}
        {thinking ? (
          <p className="px-2 text-[12.5px] text-[#A1A1A8]" aria-live="polite">
            Folio is thinking…
          </p>
        ) : null}
      </div>
      <form
        className="mt-1 rounded-[14px] border border-white/[0.08] bg-[#161618] px-2.5 pb-2 pt-2.5 focus-within:border-white/20"
        onSubmit={(event) => {
          event.preventDefault();
          const next = prompt.trim();
          if (!next) {
            toast("Write a Folio request first.");
            return;
          }
          if (thinking) return;
          onAsk(next);
          setLog((rows) => [...rows, next]);
          setPrompt("");
        }}
      >
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={2}
          aria-label="Ask Folio"
          placeholder="Ask Folio to edit this brochure…"
          className="min-h-10 w-full resize-none bg-transparent text-[13px] leading-[1.45] text-[#F2F2F3] outline-none placeholder:text-[#6E6E76]"
        />
        <div className="mt-1 flex items-center justify-between">
          <span className="inline-flex h-6 max-w-[200px] items-center gap-1.5 truncate rounded-[7px] border border-white/[0.06] bg-[#1F1F22] px-2 text-[11.5px] text-[#C9C9CE]">
            <i className="size-1.5 shrink-0 rounded-full bg-[#B08D4C]" />
            <span className="truncate">{context}</span>
          </span>
          <div className="flex items-center gap-1">
            <Tooltip label="Attach photos or PDF" side="top">
              <button type="button" aria-label="Attach" className="grid size-7 place-items-center rounded-[8px] text-[#A1A1A8] hover:bg-white/5 hover:text-white" onClick={() => toast("Photo attach is not connected yet.")}>
                <Paperclip aria-hidden size={15} strokeWidth={1.8} />
              </button>
            </Tooltip>
            <Tooltip label="Send" side="top">
              <button type="submit" aria-label="Send" className="grid size-7 place-items-center rounded-full bg-[#F2F2F3] text-[#111113] hover:bg-white">
                <ArrowUp aria-hidden size={14} strokeWidth={2.2} />
              </button>
            </Tooltip>
          </div>
        </div>
      </form>
    </aside>
  );
}
