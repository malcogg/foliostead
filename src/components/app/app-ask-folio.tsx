"use client";

import { ArrowUp, Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const suggestions = ["Start a new brochure", "Tighten a listing headline", "Turn photos into a gallery spread"];

export function AppAskFolio({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  if (!open) return null;
  return (
    <aside
      className="flex h-full w-[340px] shrink-0 flex-col self-stretch overflow-hidden rounded-[20px] border border-[var(--border-subtle)] bg-[var(--folio-bg)] text-[var(--studio-text)] max-[768px]:hidden"
      aria-label="Ask Folio"
    >
      <div className="flex h-[50px] shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
        <div className="flex items-center gap-2 text-[13.5px] font-semibold">
          <span className="grid size-[22px] place-items-center rounded-[7px] bg-[rgba(255,90,31,.12)] text-[var(--studio-accent)]">
            <Sparkles aria-hidden size={13} />
          </span>
          Ask Folio
        </div>
        <button
          type="button"
          aria-label="Close Ask Folio"
          className="grid size-7 place-items-center rounded-[8px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
          onClick={onClose}
        >
          <X aria-hidden size={15} strokeWidth={1.9} />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3.5">
        <div className="px-0.5">
          <p className="font-serif text-[24px] leading-[1.1] text-[var(--studio-text)]">Hi, I&apos;m Folio.</p>
          <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[var(--studio-text-secondary)]">
            Describe the brochure you want. I&apos;ll design it live, spread by spread, in the Studio.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          {suggestions.map((item, index) => (
            <button
              key={item}
              type="button"
              className="flex items-center gap-2.5 rounded-[10px] border border-[var(--border-subtle)] px-2.5 py-2 text-left text-[12.5px] text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
              onClick={() => router.push(`/app/new?q=${encodeURIComponent(item)}`)}
            >
              <span className="font-mono text-[10px] text-[var(--studio-text-muted)]">{index + 1}</span>
              {item}
            </button>
          ))}
        </div>
      </div>
      <form
        className="shrink-0 border-t border-[var(--border-subtle)] px-3 pb-3 pt-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          const next = prompt.trim();
          router.push(next ? `/app/new?q=${encodeURIComponent(next)}` : "/app/new");
        }}
      >
        <div className="flex items-center gap-2 rounded-[12px] border border-[var(--border-strong)] bg-[var(--input-bg)] py-1.5 pl-3 pr-1.5">
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            aria-label="Ask Folio"
            placeholder="Ask Folio to edit this brochure…"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--studio-text)] outline-none placeholder:text-[var(--studio-text-muted)]"
          />
          <button
            type="submit"
            aria-label="Send"
            className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]"
          >
            <ArrowUp aria-hidden size={14} strokeWidth={2.2} />
          </button>
        </div>
      </form>
    </aside>
  );
}
