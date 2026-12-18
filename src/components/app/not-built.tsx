"use client";

import { useToast } from "@/components/ui/toast";

export function NotBuiltButton({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const toast = useToast();
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={() => toast("Not built yet")}
    >
      {children}
    </button>
  );
}
