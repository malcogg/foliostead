"use client";

import { BarChart3, Box, FileText, Image as ImageIcon, Palette, Sparkles, Sun } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";

const items = [
  { id: "facts", label: "Facts · price, beds, HOA", Icon: FileText },
  { id: "photos", label: "Photos + chapters", Icon: ImageIcon },
  { id: "brand", label: "Brand · colors, logo, contact", Icon: Palette },
  { id: "format", label: "Format and design", Icon: Sparkles },
  { id: "addons", label: "Add-ons · 360°, 3D walk", Icon: Box },
] as const;

const after = [
  { id: "analytics", label: "Analytics", Icon: BarChart3 },
  { id: "status", label: "Brochure status", Icon: Sun },
] as const;

export function StudioRightRail({
  accent,
  onAction,
}: {
  accent: string;
  onAction: (id: (typeof items)[number]["id"] | (typeof after)[number]["id"] | "accent") => void;
}) {
  return (
    <aside className="flex w-[46px] shrink-0 flex-col items-center gap-1 py-2.5" aria-label="Brochure tools">
      {items.map(({ id, label, Icon }) => (
        <Tooltip key={id} label={label} side="left">
          <button
            type="button"
            aria-label={label}
            className="grid size-8 place-items-center rounded-[8px] text-[#8A8A92] hover:bg-white/5 hover:text-[#F2F2F3]"
            onClick={() => onAction(id)}
          >
            <Icon aria-hidden size={17} strokeWidth={1.8} />
          </button>
        </Tooltip>
      ))}
      <i className="my-1 h-px w-5 bg-white/10" />
      {after.map(({ id, label, Icon }) => (
        <Tooltip key={id} label={label} side="left">
          <button
            type="button"
            aria-label={label}
            className="grid size-8 place-items-center rounded-[8px] text-[#8A8A92] hover:bg-white/5 hover:text-[#F2F2F3]"
            onClick={() => onAction(id)}
          >
            <Icon aria-hidden size={17} strokeWidth={1.8} />
          </button>
        </Tooltip>
      ))}
      <Tooltip label="Accent color" side="left">
        <button
          type="button"
          aria-label="Accent color"
          className="grid size-8 place-items-center rounded-[8px] hover:bg-white/5"
          onClick={() => onAction("accent")}
        >
          <span className="size-3.5 rounded-full border border-white/20" style={{ background: accent }} />
        </button>
      </Tooltip>
    </aside>
  );
}
