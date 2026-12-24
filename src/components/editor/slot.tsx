"use client";

import type { CSSProperties } from "react";
import type { SlotColor, TextSlot } from "@/lib/editor-pages";
import { cn } from "@/lib/cn";

const COLORS: Record<SlotColor, string> = {
  ink: "var(--slot-ink, #101B3A)",
  accent: "var(--slot-accent, #B08D4C)",
  muted: "var(--slot-muted, #6B6E73)",
  orange: "#FF5A1F",
};

export function Slot({
  slot,
  kind,
  className,
  style,
  as: Tag = "span",
  onChange,
  onSelect,
}: {
  slot: TextSlot;
  kind: string;
  className?: string;
  style?: CSSProperties;
  as?: "span" | "h2" | "p" | "b" | "figcaption";
  onChange: (next: TextSlot) => void;
  onSelect: (kind: string, node: HTMLElement) => void;
}) {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-kind={kind}
      className={cn(
        "outline-offset-4 hover:outline hover:outline-[1.5px] hover:outline-dashed hover:outline-accent/60 focus:outline focus:outline-2 focus:outline-accent",
        slot.align === "center" && "text-center",
        className,
      )}
      style={{
        fontWeight: slot.bold ? 700 : undefined,
        fontStyle: slot.italic ? "italic" : undefined,
        color: COLORS[slot.color],
        fontSize: slot.size ? `${1 + slot.size * 0.12}em` : undefined,
        ...style,
      }}
      onFocus={(event) => onSelect(kind, event.currentTarget)}
      onMouseUp={(event) => onSelect(kind, event.currentTarget)}
      onKeyUp={(event) => onSelect(kind, event.currentTarget)}
      onPaste={(event) => {
        event.preventDefault();
        const text = event.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, text);
      }}
      onBlur={(event) => {
        onChange({ ...slot, text: (event.currentTarget.textContent ?? "").replace(/<[^>]*>/g, "") });
      }}
    >
      {slot.text}
    </Tag>
  );
}
