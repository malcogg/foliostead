"use client";

import { Ellipsis } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function EditorMoreMenu({
  onRebuild,
  onPrint,
  onShare,
  onGuides,
  onSide,
  side,
  guides,
}: {
  onRebuild: () => void;
  onPrint: () => void;
  onShare: () => void;
  onGuides: () => void;
  onSide: () => void;
  side: "outside" | "inside";
  guides: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton label="More" className="text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]">
          <Ellipsis aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-52 p-1.5">
        <button type="button" className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold hover:bg-paper-2" onClick={onRebuild}>
          Rebuild pages from listing
        </button>
        <button type="button" className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold hover:bg-paper-2" onClick={onPrint}>
          Print PDF
        </button>
        <button type="button" className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold hover:bg-paper-2" onClick={onShare}>
          Share
        </button>
        <button type="button" className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold hover:bg-paper-2" onClick={onSide}>
          {side === "outside" ? "Inside" : "Outside"}
        </button>
        <button type="button" className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold hover:bg-paper-2" onClick={onGuides}>
          {guides ? "Hide fold guides" : "Fold guides"}
        </button>
      </PopoverContent>
    </Popover>
  );
}
