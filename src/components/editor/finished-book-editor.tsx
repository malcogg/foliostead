"use client";

import { ChevronLeft, ChevronRight, Download, Eye } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AccountButton } from "@/components/app/account-button";
import { IconButton } from "@/components/ui/icon-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Pill } from "@/components/ui/pill";
import type { BrochureDraft } from "@/lib/brochure-draft";
import type { FinishedBook } from "@/lib/finished-book";

export function FinishedBookEditor({ draft, book }: { draft: BrochureDraft; book: FinishedBook }) {
  const [index, setIndex] = useState(0);
  const page = book.pages[index] ?? book.pages[0];
  const flipbookHref = `/app/brochures/${draft.id}/flipbook`;
  const pdfHref = `/app/brochures/${draft.id}/pdf`;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header data-studio-top className="flex h-[54px] shrink-0 items-center gap-2 px-2 text-[var(--studio-text)] max-[768px]:h-14">
        <Link href="/app/brochures" className="text-[13px] font-semibold text-[var(--studio-text)] no-underline">
          Brochures
        </Link>
        <b className="max-w-[220px] truncate text-[14px]">{draft.streetAddress || "Untitled draft"}</b>
        <Pill tone={draft.status === "live" ? "ok" : "neutral"}>{draft.status === "live" ? "Live" : "Draft"}</Pill>
        <span className="flex-1" />
        <ThemeToggle className="size-8" />
        <a
          href={flipbookHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-control px-3 text-[13px] font-semibold text-[var(--studio-text)] no-underline hover:bg-[var(--studio-hover)]"
        >
          <Eye aria-hidden size={16} strokeWidth={1.8} />
          Preview flipbook
        </a>
        <a
          href={pdfHref}
          className="inline-flex h-9 items-center gap-1.5 rounded-control bg-accent px-3 text-[13px] font-semibold text-white no-underline"
        >
          <Download aria-hidden size={16} strokeWidth={1.8} />
          Download PDF
        </a>
        <AccountButton />
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[104px_1fr] overflow-hidden max-[760px]:grid-cols-[72px_1fr]">
        <div className="flex min-h-0 flex-col items-center gap-2 overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2.5">
          <div className="self-start text-[10px] font-bold uppercase tracking-[0.1em] text-muted">Pages</div>
          {book.pages.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Page ${i + 1}`}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${i === index ? "text-ink" : "text-muted"}`}
              onClick={() => setIndex(i)}
            >
              <span className={`block w-20 overflow-hidden rounded border-2 max-[760px]:w-14 ${i === index ? "border-accent" : "border-transparent"} bg-paper-2`}>
                <img src={src} alt="" className="aspect-[1224/1584] w-full object-cover" />
              </span>
              <span>{i + 1}</span>
            </button>
          ))}
        </div>

        <div data-stage className="relative flex min-h-0 items-center justify-center overflow-auto rounded-[20px] border border-[var(--border-subtle)] bg-[var(--studio-stage)] p-6">
          <img
            src={page}
            alt={`Page ${index + 1}`}
            className="max-h-full max-w-full object-contain shadow-[0_30px_70px_-20px_rgba(12,13,15,0.35)]"
          />
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--chip-bg)] px-2 py-1">
            <IconButton
              label="Previous page"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            >
              <ChevronLeft aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <span className="min-w-[52px] text-center text-[13px]">
              <b>{index + 1}</b> / {book.pages.length}
            </span>
            <IconButton
              label="Next page"
              onClick={() => setIndex((value) => Math.min(book.pages.length - 1, value + 1))}
            >
              <ChevronRight aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
          </div>
        </div>
      </div>
    </div>
  );
}
