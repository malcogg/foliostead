"use client";

import { Moon, Sun } from "lucide-react";
import { themeToggleLabel } from "@/lib/theme";
import { cn } from "@/lib/cn";
import { Tooltip } from "./tooltip";
import { useTheme } from "./theme-provider";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = themeToggleLabel(theme);
  return (
    <Tooltip label={label} side="bottom">
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={toggleTheme}
        className={cn(
          "inline-grid size-9 shrink-0 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]",
          "hover:bg-[var(--bg-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          className,
        )}
      >
        {theme === "dark" ? <Sun aria-hidden size={16} strokeWidth={1.8} /> : <Moon aria-hidden size={16} strokeWidth={1.8} />}
      </button>
    </Tooltip>
  );
}
