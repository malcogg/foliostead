"use client";

import { Monitor, Smartphone } from "lucide-react";
import { FoldIcon } from "@/components/ui/fold-icon";
import { IconButton } from "@/components/ui/icon-button";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import { cn } from "@/lib/cn";

const tips: Record<BookFormat | "single", string> = {
  flipbook: "Flipbook",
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
  single,
  phoneView,
  onFormat,
  onSingle,
  onPhoneView,
}: {
  format: BookFormat;
  single: boolean;
  phoneView: boolean;
  onFormat: (format: BookFormat) => void;
  onSingle: (single: boolean) => void;
  onPhoneView: (phone: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-0.5" role="tablist" aria-label="Brochure format">
      <button
        type="button"
        role="tab"
        aria-selected={format === "flipbook" && !single}
        aria-label={tips.flipbook}
        title={tips.flipbook}
        onClick={() => {
          onFormat("flipbook");
          onSingle(false);
        }}
        className={cn("grid h-8 w-10 place-items-center rounded-[8px]", format === "flipbook" && !single ? "bg-white text-ink" : "text-white/75 hover:bg-white/10")}
      >
        <svg viewBox="0 0 72 48" className="h-[18px] w-[27px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M36 10c-6-4-16-4-24-1v29c8-3 18-3 24 1 6-4 16-4 24-1V9c-8-3-18-3-24 1z" />
          <path d="M36 10v29" />
        </svg>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={single}
        aria-label={tips.single}
        title={tips.single}
        onClick={() => onSingle(true)}
        className={cn("grid h-8 w-10 place-items-center rounded-[8px]", single && format === "flipbook" ? "bg-white text-ink" : "text-white/75 hover:bg-white/10")}
      >
        <svg viewBox="0 0 72 48" className="h-[18px] w-[27px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="24" y="3" width="24" height="42" rx="3" />
          <path d="M29 12h14M29 18h14M29 24h9" />
        </svg>
      </button>
      {BOOK_FORMATS.filter((item) => item.id !== "flipbook").map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={format === item.id}
          aria-label={tips[item.id]}
          title={tips[item.id]}
          onClick={() => {
            onFormat(item.id);
            onSingle(true);
          }}
          className={cn("grid h-8 w-10 place-items-center rounded-[8px]", format === item.id ? "bg-white text-ink" : "text-white/75 hover:bg-white/10")}
        >
          <FoldIcon format={item.id} className="h-[18px] w-[27px]" />
        </button>
      ))}
      {single ? (
        <span className="ml-1 flex items-center gap-0.5" role="group" aria-label="Single page device">
          <IconButton label="Desktop single page" className="text-white/80 hover:bg-white/10 hover:text-white" pressed={!phoneView} onClick={() => onPhoneView(false)}>
            <Monitor aria-hidden size={16} strokeWidth={1.8} />
          </IconButton>
          <IconButton label="Mobile single page" className="text-white/80 hover:bg-white/10 hover:text-white" pressed={phoneView} onClick={() => onPhoneView(true)}>
            <Smartphone aria-hidden size={16} strokeWidth={1.8} />
          </IconButton>
        </span>
      ) : null}
    </div>
  );
}
