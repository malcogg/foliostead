"use client";

import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/cn";

type SwitchProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
  hideLabel?: boolean;
};

export function Switch({ label, checked, onCheckedChange, className, hideLabel = false }: SwitchProps) {
  return (
    <label className={cn("inline-flex max-w-full items-center gap-2.5 text-[13.5px] font-medium", className)}>
      <SwitchPrimitive.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={label}
        className="tg relative h-[22px] w-[38px] shrink-0 rounded-full bg-[var(--border-strong)] text-[var(--studio-text)] outline-none data-[state=checked]:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <SwitchPrimitive.Thumb className="block size-4 translate-x-[3px] rounded-full bg-[var(--studio-solid-bg)] shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform data-[state=checked]:translate-x-[19px] motion-reduce:transition-none" />
      </SwitchPrimitive.Root>
      {hideLabel ? null : label}
    </label>
  );
}
