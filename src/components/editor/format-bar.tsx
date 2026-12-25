"use client";

import { Monitor, Smartphone } from "lucide-react";
import { FoldIcon } from "@/components/ui/fold-icon";
import { IconButton } from "@/components/ui/icon-button";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import { cn } from "@/lib/cn";

const tips: Record<BookFormat, string> = {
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
    <div className="flex items-center gap-0.5" role="tablist" aria-label="Brochure format">
      {BOOK_FORMATS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={format === item.id}
          aria-label={tips[item.id]}
          title={tips[item.id]}
          onClick={() => onFormat(item.id)}
          className={cn("grid h-8 w-10 place-items-center rounded-[8px]", format === item.id ? "bg-white text-ink" : "text-white/75 hover:bg-white/10")}
        >
          {item.id === "flipbook" ? (
            <svg viewBox="0 0 72 48" className="h-[18px] w-[27px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M36 10c-6-4-16-4-24-1v29c8-3 18-3 24 1 6-4 16-4 24-1V9c-8-3-18-3-24 1z" />
              <path d="M36 10v29" />
            </svg>
          ) : item.id === "single" ? (
            <svg viewBox="0 0 72 48" className="h-[18px] w-[27px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="24" y="3" width="24" height="42" rx="3" />
              <path d="M29 12h14M29 18h14M29 24h9" />
            </svg>
          ) : (
            <FoldIcon format={item.id} className="h-[18px] w-[27px]" />
          )}
        </button>
      ))}
      {format === "single" ? (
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
