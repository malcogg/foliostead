"use client";

import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/cn";
import { Tooltip } from "./tooltip";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  side?: "top" | "right" | "bottom" | "left";
  pressed?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

export function IconButton({
  label,
  side = "top",
  pressed,
  className,
  ref,
  type,
  children,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip label={label} side={side}>
      <button
        ref={ref}
        type={type ?? "button"}
        data-slot="icon-button"
        aria-label={label}
        aria-pressed={pressed}
        className={cn(
          "inline-grid size-[34px] shrink-0 place-items-center rounded-control border-0 bg-transparent p-0 text-[var(--studio-text-secondary)]",
          "hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          pressed && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)] hover:bg-[var(--studio-solid-bg)] hover:text-[var(--studio-solid-ink)]",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    </Tooltip>
  );
}
