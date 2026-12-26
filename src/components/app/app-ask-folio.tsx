"use client";

import { Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AppAskFolio({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  if (!open) return null;
  return (
    <aside
      className="flex w-[340px] shrink-0 flex-col border-l border-[var(--studio-border)] bg-[var(--studio-panel)] px-3.5 pb-3 text-[var(--studio-text)] max-[768px]:hidden"
      aria-label="Ask Folio"
    >
      <div className="flex h-11 items-center justify-between px-1">
        <div className="flex items-center gap-2 text-[13.5px] font-medium">
          <Sparkles aria-hidden size={15} className="text-[#E8C98A]" />
          Ask Folio
          <span className="text-[11px] text-[var(--studio-muted)]">Design Bible v1</span>
        </div>
        <button type="button" aria-label="Close Ask Folio" className="grid size-7 place-items-center rounded-[8px] hover:bg-[var(--studio-hover)]" onClick={onClose}>
          <X aria-hidden size={15} strokeWidth={1.9} />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 px-1 pb-4 text-[13px] text-[var(--studio-muted)]">
        <p>Describe the brochure you want. I’ll design it live, spread by spread, in the Studio.</p>
      </div>
      <form
        className="rounded-[14px] border border-[var(--studio-border)] bg-[var(--bg-elevated)] px-2.5 py-2"
        onSubmit={(event) => {
          event.preventDefault();
          const next = prompt.trim();
          router.push(next ? `/app/new?q=${encodeURIComponent(next)}` : "/app/new");
        }}
      >
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={2}
          aria-label="Ask Folio"
          placeholder="Ask Folio to edit this brochure…"
          className="min-h-10 w-full resize-none bg-transparent text-[13px] outline-none"
        />
        <button type="submit" className="mt-1 h-8 rounded-full bg-[var(--studio-text)] px-3 text-[12.5px] font-semibold text-[var(--studio-bg)]">
          Send
        </button>
      </form>
    </aside>
  );
}
