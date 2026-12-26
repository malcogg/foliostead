"use client";

import { FoldIcon } from "@/components/ui/fold-icon";
import { BOOK_DESIGNS, tokensForStyle, type BookDesign } from "@/lib/brochure-designs";
import { pickerPackId } from "@/lib/style-packs";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import { cn } from "@/lib/cn";

export function FormatPicker({
  format,
  design,
  pack,
  onFormat,
  onDesign,
}: {
  format: BookFormat;
  design: BookDesign;
  pack?: BookDesign;
  onFormat: (format: BookFormat) => void;
  onDesign: (design: BookDesign) => void;
}) {
  const selected = BOOK_FORMATS.find((item) => item.id === format) ?? BOOK_FORMATS[0];
  const selectedPack = pickerPackId({ design, pack });
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="font-serif text-[19px] font-[450]">Format</h3>
        <div className="mt-3 grid grid-cols-2 gap-2 min-[761px]:grid-cols-4">
          {BOOK_FORMATS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onFormat(item.id)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-[14px] border px-2 py-3 text-center",
                format === item.id ? "border-ink bg-ink text-white" : "border-line-strong bg-white text-ink",
              )}
            >
              <FoldIcon format={item.id} className="h-10 w-[60px]" />
              <span className="text-[12px] font-semibold leading-tight">{item.label}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">{selected.preview}</p>
      </div>
      <div>
        <h3 className="font-serif text-[19px] font-[450]">Design</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {BOOK_DESIGNS.map((item) => {
            const tokens = tokensForStyle({ design: item.id, pack: item.id });
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onDesign(item.id)}
                className={cn(
                  "rounded-[14px] border p-2 text-left",
                  selectedPack === item.id ? "border-ink" : "border-line-strong",
                )}
              >
                <span
                  className="block h-[72px] rounded-[10px] border border-black/5 px-3 py-2"
                  style={{ background: tokens.paper, fontFamily: tokens.heading }}
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3D4454]">Cover</span>
                  <span className="mt-1 block text-[16px] leading-tight" style={{ fontFamily: tokens.heading }}>
                    Aa
                  </span>
                  <span className="mt-1 block text-[11px]" style={{ fontFamily: tokens.body }}>
                    Body type
                  </span>
                </span>
                <span className="mt-2 block text-[12.5px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
