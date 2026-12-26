"use client";

import { Monitor, Smartphone } from "lucide-react";
import { FoldIcon } from "@/components/ui/fold-icon";
import { Tooltip } from "@/components/ui/tooltip";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import { cn } from "@/lib/cn";

const tips: Record<BookFormat, string> = {
  flipbook: "Flipbook · 2-page spread",
  single: "Single page",
  trifold: "Letter tri-fold",
  gatefold: "Gatefold",
  "double-gatefold": "Double gatefold",
  accordion: "Accordion (Z)",
  "double-parallel": "Double parallel",
  french: "French fold",
};

export function FormatBar({
  format,
  phoneView,
  onFormat,
  onPhoneView,
}: {
  format: BookFormat;
  phoneView: boolean;
  onFormat: (format: BookFormat) => void;
  onPhoneView: (phone: boolean) => void;
}) {
  return (
    <div className="flex shrink-0 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--chip-bg)] p-[2px] backdrop-blur-[12px]" role="tablist" aria-label="Brochure format">
      {BOOK_FORMATS.map((item) => (
        <Tooltip key={item.id} label={tips[item.id]} side="bottom">
          <button
            type="button"
            role="tab"
            aria-selected={format === item.id}
            aria-label={tips[item.id]}
            onClick={() => onFormat(item.id)}
            className={cn(
              "grid h-6 place-items-center rounded-full px-0.5 outline-none focus-visible:outline-none",
              format === item.id
                ? "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)] shadow-[0_1px_2px_rgba(0,0,0,.12)]"
                : "text-[var(--studio-text-secondary)] hover:text-[var(--studio-text)]",
            )}
          >
            {item.id === "flipbook" ? (
              <svg viewBox="0 0 72 48" className="h-[16px] w-[24px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M36 10c-6-4-16-4-24-1v29c8-3 18-3 24 1 6-4 16-4 24-1V9c-8-3-18-3-24 1z" />
                <path d="M36 10v29" />
              </svg>
            ) : item.id === "single" ? (
              <svg viewBox="0 0 72 48" className="h-[16px] w-[24px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="24" y="3" width="24" height="42" rx="3" />
                <path d="M29 12h14M29 18h14M29 24h9" />
              </svg>
            ) : (
              <FoldIcon format={item.id} className="h-[16px] w-[24px]" />
            )}
          </button>
        </Tooltip>
      ))}
      {format === "single" ? (
        <span className="ml-0.5 flex items-center gap-0.5 border-l border-[var(--border-subtle)] pl-1" role="group" aria-label="Single page device">
          <Tooltip label="Desktop single page" side="bottom">
            <button
              type="button"
              aria-label="Desktop single page"
              aria-pressed={!phoneView}
              className={cn(
                "grid size-6 place-items-center rounded-full",
                !phoneView ? "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]" : "text-[var(--studio-text-secondary)]",
              )}
              onClick={() => onPhoneView(false)}
            >
              <Monitor aria-hidden size={15} strokeWidth={1.8} />
            </button>
          </Tooltip>
          <Tooltip label="Mobile single page" side="bottom">
            <button
              type="button"
              aria-label="Mobile single page"
              aria-pressed={phoneView}
              className={cn(
                "grid size-6 place-items-center rounded-full",
                phoneView ? "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]" : "text-[var(--studio-text-secondary)]",
              )}
              onClick={() => onPhoneView(true)}
            >
              <Smartphone aria-hidden size={15} strokeWidth={1.8} />
            </button>
          </Tooltip>
        </span>
      ) : null}
    </div>
  );
}
