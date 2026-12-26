"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { FormatView } from "@/components/brochure/format-view";
import type { BrochureDocument } from "@/lib/brochure-document";
import type { BookFormat } from "@/lib/brochure-formats";
import { creasePercents, fitScale, formatLayout, type FoldSide } from "@/lib/format-layouts";
import { FORMAT_CSS } from "@/lib/format-css";

export function FoldSheetStage({
  format,
  doc,
  side,
  device,
  guides,
  onSide,
  onGuides,
  onSelect,
  reserveRight = 24,
}: {
  format: BookFormat;
  doc: BrochureDocument;
  side: FoldSide;
  device: "desktop" | "mobile";
  guides: boolean;
  onSide?: (side: FoldSide) => void;
  onGuides?: () => void;
  onSelect?: (kind: string, node: HTMLElement) => void;
  reserveRight?: number;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const layout = formatLayout(format);
  const mobileSingle = format === "single" && device === "mobile";
  const folded = format !== "flipbook" && format !== "single";
  const [place, setPlace] = useState({ scale: 1, left: 0, top: 18 });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const apply = () => {
      const box = stage.getBoundingClientRect();
      if (mobileSingle) {
        setPlace({ scale: 1, left: Math.max(0, (box.width - 390) / 2), top: 12 });
        return;
      }
      const availW = Math.max(120, box.width - 48 - reserveRight);
      const scale = Math.max(0.05, Math.min(fitScale(availW, box.height - 120, layout.w, layout.h), 1));
      setPlace({
        scale,
        left: Math.round(48 + (availW - layout.w * scale) / 2),
        top: Math.round(Math.max(48, (box.height - 88 - layout.h * scale) / 2)),
      });
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [layout.h, layout.w, mobileSingle, reserveRight]);

  const creases = creasePercents(layout);
  const total = layout.ratios.reduce((sum, value) => sum + value, 0) || 1;

  return (
    <div ref={stageRef} className="relative h-full min-h-0 overflow-auto">
      <style>{FORMAT_CSS}</style>
      {folded ? (
        <div
          className="absolute top-3 z-[25] flex -translate-x-1/2 items-center gap-2 overflow-x-auto rounded-full border border-white/10 bg-[rgba(17,17,19,.88)] px-1.5 py-1 text-[11.5px] font-medium text-[#E8E8EA] shadow-[0_10px_28px_-12px_rgba(0,0,0,.55)] backdrop-blur-[12px] max-[768px]:scale-[.92]"
          role="toolbar"
          aria-label="Fold sheet controls"
          style={{
            left: `calc(48px + (100% - ${48 + reserveRight}px) / 2)`,
            maxWidth: `calc(100% - ${48 + reserveRight}px)`,
          }}
        >
          <div className="inline-flex gap-0.5 rounded-full bg-white/[0.06] p-0.5" role="group" aria-label="Sheet side">
            {layout.sideLabels.map((label, index) => {
              const value: FoldSide = index === 0 ? "outside" : "inside";
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={side === value}
                  className={`h-6 rounded-full px-2.5 text-[11.5px] ${side === value ? "bg-[#F2F2F3] font-semibold text-[#101B3A]" : "text-[#A1A1A8]"}`}
                  onClick={() => onSide?.(value)}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <i className="h-3.5 w-px bg-white/10" />
          <button
            type="button"
            className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] ${guides ? "border border-[#B08D4C]/45 bg-[#B08D4C]/20 text-[#F3D99B]" : "text-[#B9B9C0]"}`}
            onClick={() => onGuides?.()}
          >
            <i className="size-1.5 rounded-full bg-current" />
            Fold & Safe Zones
          </button>
          <span className="hidden px-2 text-[11px] tracking-[0.02em] text-[#9A9AA2] min-[769px]:inline">{layout.spec}</span>
        </div>
      ) : null}
      <div
        className="absolute origin-top-left"
        style={{
          left: place.left,
          top: place.top,
          width: mobileSingle ? 390 : layout.w,
          height: mobileSingle ? "auto" : layout.h,
          transform: mobileSingle ? undefined : `scale(${place.scale})`,
        }}
      >
        <div className="relative" style={{ width: mobileSingle ? 390 : layout.w, height: mobileSingle ? "auto" : layout.h, boxShadow: "0 30px 70px -20px rgba(12,13,15,0.35)" }}>
          <FormatView format={format} doc={doc} side={side} device={device} onSelect={onSelect} />
          {guides && !mobileSingle ? (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div className="absolute border border-dashed border-[#B08D4C]/80" style={{ inset: 12 }} />
              <div className="absolute border border-[#B08D4C]/50" style={{ inset: 24 }} />
              {layout.grid ? <div className="absolute left-0 right-0 top-1/2 border-t-[1.5px] border-dashed border-[#B08D4C]" /> : null}
              {creases.map((mark, index) => (
                <div
                  key={mark}
                  className="absolute top-0 bottom-0 border-l-[1.5px] border-[#B08D4C]"
                  style={{
                    left: `${mark}%`,
                    borderStyle: layout.valleys.includes(index) ? "dotted" : "dashed",
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {folded && guides ? (
        <div className="absolute bottom-16 left-1/2 z-[24] flex w-[min(520px,calc(100%-24px))] -translate-x-1/2 overflow-hidden rounded-[8px] border border-[#B08D4C]/40 bg-[rgba(17,17,19,.88)] text-[10px] font-medium text-[#F3D99B]">
          {layout.ratios.map((ratio, index) => (
            <div
              key={`${layout.ratioLabels[index]}-${index}`}
              className="truncate border-r border-[#B08D4C]/25 px-1.5 py-1 last:border-r-0"
              style={{ flex: `${ratio / total} 1 0` }}
            >
              {layout.ratioLabels[index]}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
