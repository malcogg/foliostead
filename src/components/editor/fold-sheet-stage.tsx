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
}: {
  format: BookFormat;
  doc: BrochureDocument;
  side: FoldSide;
  device: "desktop" | "mobile";
  guides: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const layout = formatLayout(format);
  const mobileSingle = format === "single" && device === "mobile";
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
      const scale = Math.max(0.15, Math.min(fitScale(box.width - 48, box.height - 88, layout.w, layout.h), 1));
      setPlace({
        scale,
        left: Math.round((box.width - layout.w * scale) / 2),
        top: Math.round(Math.max(12, (box.height - 56 - layout.h * scale) / 2)),
      });
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [layout.h, layout.w, mobileSingle]);

  const creases = creasePercents(layout);

  return (
    <div ref={stageRef} className="relative h-full min-h-0 overflow-auto">
      <style>{FORMAT_CSS}</style>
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
          <FormatView format={format} doc={doc} side={side} device={device} />
          {guides && !mobileSingle ? (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div className="absolute border border-dashed border-[#B08D4C]/80" style={{ inset: 12 }} />
              <div className="absolute border border-[#B08D4C]/50" style={{ inset: 24 }} />
              {layout.grid ? (
                <div className="absolute left-0 right-0 top-1/2 border-t-[1.5px] border-dashed border-[#B08D4C]" />
              ) : null}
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
    </div>
  );
}
