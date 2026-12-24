"use client";

import { BOOK_DESIGNS, type BookDesign } from "@/lib/brochure-designs";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import { cn } from "@/lib/cn";

export function FormatPicker({
  format,
  design,
  onFormat,
  onDesign,
}: {
  format: BookFormat;
  design: BookDesign;
  onFormat: (format: BookFormat) => void;
  onDesign: (design: BookDesign) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="font-serif text-[19px] font-[450]">Format</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {BOOK_FORMATS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onFormat(item.id)}
              className={cn(
                "h-10 rounded-full border px-4 text-[14px] font-semibold",
                format === item.id ? "border-ink bg-ink text-white" : "border-line-strong bg-white",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-serif text-[19px] font-[450]">Design</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {BOOK_DESIGNS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onDesign(item.id)}
              className={cn(
                "h-10 rounded-full border px-4 text-[14px] font-semibold",
                design === item.id ? "border-ink bg-ink text-white" : "border-line-strong bg-white",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
