"use client";

import { ArrowUp, Clock, Paperclip, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/toast";
import { sanitizePastedSource } from "@/lib/sanitize-pasted-source";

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
    <aside
      className="flex h-full w-[340px] shrink-0 flex-col self-stretch overflow-hidden rounded-[20px] border border-[var(--border-subtle)] bg-[var(--folio-bg)] text-[var(--studio-text)] max-[768px]:hidden"
      aria-label="Ask Folio"
    >
      <div className="flex h-[50px] shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
        <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--studio-text)]">
          <span className="grid size-[22px] place-items-center rounded-[7px] bg-[rgba(255,90,31,.12)] text-[var(--studio-accent)]">
            <Sparkles aria-hidden size={13} />
          </span>
          Ask Folio
        </div>
        <div className="flex gap-0.5">
          <Tooltip label="Undo last Folio edit" side="bottom">
            <button
              type="button"
              aria-label="Undo last Folio edit"
              className="grid size-7 place-items-center rounded-[8px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
              onClick={onUndo}
              disabled={!canUndo}
            >
              <Clock aria-hidden size={15} strokeWidth={1.8} />
            </button>
          </Tooltip>
          <Tooltip label="Close" side="bottom">
            <button
              type="button"
              aria-label="Close Ask Folio"
              className="grid size-7 place-items-center rounded-[8px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
              onClick={onClose}
            >
              <X aria-hidden size={15} strokeWidth={1.9} />
            </button>
          </Tooltip>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3.5">
        <div className="px-0.5">
          <p className="font-serif text-[24px] leading-[1.1] text-[var(--studio-text)]">Hi, I&apos;m Folio.</p>
          <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[var(--studio-text-secondary)]">Suggested for this spread</p>
        </div>
        <div className="flex flex-col gap-1.5">
          {suggestions.map((item, index) => (
            <button
              key={item}
              type="button"
              className="flex items-center gap-2.5 rounded-[10px] border border-[var(--border-subtle)] px-2.5 py-2 text-left text-[12.5px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
              onClick={() => {
                onAsk(item);
                setLog((current) => [...current, item]);
              }}
            >
              <span className="font-mono text-[10px] text-[var(--studio-text-muted)]">{index + 1}</span>
              {item}
            </button>
          ))}
        </div>
        {rows.map((item) => (
          <p
            key={item}
            className="self-end rounded-[14px] rounded-br-[4px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-[12.5px] text-[var(--studio-text)]"
          >
            {item}
          </p>
        ))}
        {thinking ? (
          <p className="px-0.5 text-[12.5px] text-[var(--studio-text-secondary)]" aria-live="polite">
            Folio is thinking…
          </p>
        ) : null}
      </div>
      <form
        className="shrink-0 border-t border-[var(--border-subtle)] px-3 pb-3 pt-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          const next = sanitizePastedSource(prompt).trim();
          if (!next) {
            toast("Write a Folio request first.");
            return;
          }
          if (thinking) return;
          onAsk(next);
          setLog((current) => [...current, next]);
          setPrompt("");
        }}
      >
        <div className="mb-2 inline-flex h-6 max-w-full items-center gap-1.5 truncate rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-[11.5px] text-[var(--studio-text-secondary)]">
          <i className="size-1.5 shrink-0 rounded-full bg-[#B08D4C]" />
          <span className="truncate">{context}</span>
        </div>
        <div className="flex items-center gap-2 rounded-[12px] border border-[var(--border-strong)] bg-[var(--input-bg)] py-1.5 pl-3 pr-1.5">
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            aria-label="Ask Folio"
            placeholder="Ask Folio to edit this brochure…"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--studio-text)] outline-none placeholder:text-[var(--studio-text-muted)]"
          />
          <Tooltip label="Attach photos or PDF" side="top">
            <button
              type="button"
              aria-label="Attach"
              className="grid size-7 place-items-center rounded-[8px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
              onClick={() => toast("Photo attach is not connected yet.")}
            >
              <Paperclip aria-hidden size={15} strokeWidth={1.8} />
            </button>
          </Tooltip>
          <Tooltip label="Send" side="top">
            <button
              type="submit"
              aria-label="Send"
              className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]"
            >
              <ArrowUp aria-hidden size={14} strokeWidth={2.2} />
            </button>
          </Tooltip>
        </div>
      </form>
    </aside>
  );
}
