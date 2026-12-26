"use client";

import {
  Clock,
  Ellipsis,
  Grid2x2,
  Home,
  Paperclip,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AccountButton } from "@/components/app/account-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useToast } from "@/components/ui/toast";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import type { DraftStyle } from "@/lib/brochure-draft";
import { FoldIcon } from "@/components/ui/fold-icon";
import { PREMIUM_ROWS } from "./premium-toggles";

export function MobileEditorChrome({
  title,
  format,
  style,
  onPublish,
  onPrint,
  onShare,
  onFormat,
  onPages,
  onAsk,
  onStyle,
}: {
  title: string;
  format: BookFormat;
  style: DraftStyle;
  onPublish: () => void;
  onPrint: () => void;
  onShare: () => void;
  onFormat: (format: BookFormat) => void;
  onPages: () => void;
  onAsk: (prompt: string) => void;
  onStyle: (style: DraftStyle) => void;
}) {
  const toast = useToast();
  const [more, setMore] = useState(false);
  const [formats, setFormats] = useState(false);
  const [ask, setAsk] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [hist, setHist] = useState(false);

  return (
    <div className="pointer-events-none absolute inset-0 z-40 min-[769px]:hidden">
      <header className="pointer-events-auto absolute inset-x-0 top-0 flex h-[52px] items-center justify-between bg-[#09090B] px-2.5 text-[#EDEDEF]">
        <Link href="/app/brochures" aria-label="Home" title="Home" className="grid size-9 place-items-center rounded-full">
          <Home aria-hidden size={20} strokeWidth={1.8} />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle className="size-9" />
          <AccountButton />
          <button type="button" aria-label="More" title="More" className="grid size-9 place-items-center rounded-full border border-white/10 bg-[#17171A]" onClick={() => setMore(true)}>
            <Ellipsis aria-hidden size={18} />
          </button>
          <button type="button" className="h-[34px] rounded-full bg-white px-4 text-[14.5px] font-semibold text-[#0D0D0F]" onClick={onPublish}>
            Publish
          </button>
        </div>
      </header>

      <div
        data-mobile-pill="pages"
        className="pointer-events-auto absolute left-3.5 flex items-center gap-0.5 rounded-full border border-white/10 bg-[#0A0A0C] p-1.5"
        style={{ bottom: "calc(16px + env(safe-area-inset-bottom))" }}
      >
        <button type="button" aria-label="Pages" title="Pages" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={onPages}>
          <Grid2x2 aria-hidden size={18} strokeWidth={1.8} />
        </button>
      </div>

      <div
        data-mobile-pill="tools"
        className="pointer-events-auto absolute right-3.5 flex items-center gap-0.5 rounded-full border border-white/10 bg-[#0A0A0C] p-1.5"
        style={{ bottom: "calc(16px + env(safe-area-inset-bottom))" }}
      >
        <button type="button" aria-label="Format" title="Format" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setFormats((value) => !value)}>
          <Grid2x2 aria-hidden size={18} strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="More actions" title="More" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setMore(true)}>
          <Ellipsis aria-hidden size={18} />
        </button>
        <button type="button" aria-label="Ask Folio" title="Ask Folio" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setAsk(true)}>
          <Sparkles aria-hidden size={18} strokeWidth={1.8} />
        </button>
      </div>

      {formats ? (
        <div className="pointer-events-auto absolute right-3.5 max-h-[calc(100dvh-150px)] w-[min(340px,calc(100vw-28px))] overflow-auto rounded-2xl border border-white/10 bg-[#0A0A0C] p-2 text-[#F4F4F5]" style={{ bottom: "calc(74px + env(safe-area-inset-bottom))" }}>
          {BOOK_FORMATS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-2.5 text-left ${format === item.id ? "bg-white/10" : ""}`}
              onClick={() => {
                onFormat(item.id);
                setFormats(false);
              }}
            >
              <FoldIcon format={item.id} className="h-5 w-8" />
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      {more ? (
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 max-h-[78vh] overflow-auto rounded-t-[20px] border-t border-white/10 bg-[#0A0A0C] pb-5 text-[#F4F4F5]">
          <div className="mx-auto mt-3 h-1 w-9 rounded bg-[#3A3A40]" />
          <div className="flex items-center justify-between px-5 py-3">
            <b>Brochure</b>
            <button type="button" aria-label="Close" onClick={() => setMore(false)}>
              <X aria-hidden size={18} />
            </button>
          </div>
          {[
            ["Print PDF", onPrint],
            ["Share", onShare],
          ].map(([label, action]) => (
            <button
              key={String(label)}
              type="button"
              className="flex min-h-11 w-full items-center px-5 text-left text-[15.5px]"
              onClick={() => {
                (action as () => void)();
                setMore(false);
              }}
            >
              {label as string}
            </button>
          ))}
          <div className="px-5 pb-2 pt-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#6E6E76]">Premium · Standard</div>
          {PREMIUM_ROWS.map((row, index) => {
            const checked = Boolean(style[row.key]);
            return (
              <button
                key={row.key}
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={row.label}
                className="flex min-h-11 w-full items-center justify-between px-5 text-left text-[15.5px]"
                onClick={() => onStyle({ ...style, [row.key]: !checked })}
              >
                <span>
                  <span className="mr-2 text-[11px] text-white/40">{String(index + 1).padStart(2, "0")}</span>
                  {row.label}
                </span>
                <span className={`relative h-[21px] w-9 rounded-full ${checked ? "bg-[#22C55E]" : "bg-[#2E2E34]"}`}>
                  <span className={`absolute left-0.5 top-[2.5px] size-4 rounded-full bg-white transition-transform ${checked ? "translate-x-[16px]" : ""}`} />
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {ask ? (
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 top-16 flex flex-col rounded-t-[20px] border-t border-white/10 bg-[#0A0A0C] text-[#F4F4F5]" role="dialog" aria-label="Ask Folio">
          <div className="mx-auto mt-3 h-1 w-9 rounded bg-[#3A3A40]" />
          <div className="flex items-center justify-between px-5 py-3">
            <b>Ask Folio</b>
            <div className="flex gap-1">
              <button type="button" aria-label="History" onClick={() => setHist((value) => !value)}>
                <Clock aria-hidden size={18} />
              </button>
              <button type="button" aria-label="Close Ask Folio" onClick={() => setAsk(false)}>
                <X aria-hidden size={18} />
              </button>
            </div>
          </div>
          {hist ? <p className="px-5 text-[13px] text-white/50">No Folio history on this visit.</p> : null}
          <div className="flex-1 overflow-auto px-5 text-[14.5px] text-white/70">Folio previews a local edit. Undo restores the previous pages.</div>
          <div className="flex flex-col px-5 pb-2">
            {["Tighten the headline for luxury buyers", "Switch to Letter Tri-fold for open house", "Summarize the listing highlights"].map((item) => (
              <button key={item} type="button" className="py-2.5 text-left text-[15px] text-white/55" onClick={() => onAsk(item)}>
                {item}
              </button>
            ))}
          </div>
          <form
            className="mx-2 mb-3 flex items-center gap-2 rounded-[14px] border border-white/10 bg-[#0A0A0C] px-3 py-2"
            onSubmit={(event) => {
              event.preventDefault();
              const next = prompt.trim();
              if (!next) return;
              onAsk(next);
              setPrompt("");
            }}
          >
            <input value={prompt} onChange={(event) => setPrompt(event.target.value)} aria-label="Ask Folio" placeholder="What can I do for you" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
            <span className="max-w-[120px] truncate rounded-[9px] bg-[#1C1C1F] px-2 py-1 text-[12px]">{title}</span>
            <button type="button" aria-label="Attach" className="grid size-8 place-items-center text-white/60" onClick={() => toast("Photo attach is not connected yet.")}>
              <Paperclip aria-hidden size={16} />
            </button>
            <button type="submit" aria-label="Send" disabled={!prompt.trim()} className="grid size-8 place-items-center rounded-full bg-white text-[#0D0D0F] disabled:opacity-40">
              <Send aria-hidden size={14} />
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
