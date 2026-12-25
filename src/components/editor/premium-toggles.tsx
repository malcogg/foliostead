"use client";

import { Switch } from "@/components/ui/switch";
import type { DraftStyle } from "@/lib/brochure-draft";

const rows: { key: keyof DraftStyle; label: string }[] = [
  { key: "wide", label: "Wide format" },
  { key: "theater", label: "Theater mode" },
  { key: "readingLight", label: "Reading light" },
  { key: "chapters", label: "Story chapters" },
  { key: "dragTurn", label: "Drag-to-turn" },
  { key: "photoMotion", label: "Slow photo motion" },
  { key: "matchingPdf", label: "Matching Print PDF" },
];

export function PremiumToggles({
  style,
  onChange,
}: {
  style: DraftStyle;
  onChange: (style: DraftStyle) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12.5px] text-muted">7 viewer features, standard on every new brochure.</p>
      {rows.map((row) => (
        <Switch
          key={row.key}
          label={row.label}
          checked={Boolean(style[row.key])}
          onCheckedChange={(checked) => onChange({ ...style, [row.key]: checked })}
        />
      ))}
    </div>
  );
}
