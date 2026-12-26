"use client";

import { CreditCard, Moon, PanelLeftClose, PanelLeftOpen, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { useTheme } from "@/components/ui/theme-provider";
import { themeToggleLabel } from "@/lib/theme";
import { demoNav, iconFor } from "@/lib/demo/nav";

const STORAGE_KEY = "fs-rail";
const AFTER_PUBLISH = new Set(["leads", "analytics", "company", "agent"]);
const railListeners = new Set<() => void>();

function subscribeRail(listener: () => void) {
  railListeners.add(listener);
  return () => railListeners.delete(listener);
}

function readRailExpanded() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "expanded";
  } catch {
    return false;
  }
}

function writeRailExpanded(expanded: boolean) {
  localStorage.setItem(STORAGE_KEY, expanded ? "expanded" : "collapsed");
  railListeners.forEach((listener) => listener());
}

export function StudioShellRail({
  creditLabel,
  hasPublished = false,
  account = null,
  editor = false,
  onExport,
}: {
  creditLabel?: string;
  hasPublished?: boolean;
  account?: React.ReactNode;
  editor?: boolean;
  onExport?: () => void;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const expanded = useSyncExternalStore(subscribeRail, readRailExpanded, () => false);
  const themeLabel = themeToggleLabel(theme);

  function toggle() {
    writeRailExpanded(!expanded);
  }

  const items = demoNav.filter((item) => item.ready && (hasPublished || !AFTER_PUBLISH.has(item.id)));

  return (
    <aside
      className="fs-rail row-span-3 flex shrink-0 flex-col gap-1 overflow-visible border-r border-[var(--studio-border)] px-2 py-3 max-[768px]:hidden"
      data-expanded={expanded ? "true" : "false"}
      data-collapsed={expanded ? "false" : "true"}
      data-ready="true"
      aria-label="Studio rail"
    >
      <div className="mb-2 flex h-[38px] items-center gap-2.5 px-1.5">
        <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
          <rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="9" y="8" width="10" height="7" rx="1" fill="#FF5A1F" />
          <path d="M9 19h10M9 22.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="fs-rail-label truncate text-[15px] font-bold tracking-[-0.01em]">Foliostead</span>
      </div>
      {items.map((item) => {
        const Icon = iconFor(item.id);
        const active = item.href === pathname || (item.id === "brochures" && pathname.includes("/edit"));
        const label = editor && item.id === "brochures" ? "Dashboard" : item.label;
        return (
          <Tooltip key={item.id} label={label} side="right">
            <Link
              href={item.href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-[38px] items-center gap-3 rounded-[10px] px-2.5 text-[13px] font-medium ${
                active ? "bg-[var(--studio-hover)] text-[var(--studio-text)]" : "text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-text)]"
              }`}
            >
              <Icon aria-hidden size={17} strokeWidth={1.8} className="shrink-0" />
              <span className="fs-rail-label truncate">{item.label}</span>
            </Link>
          </Tooltip>
        );
      })}
      {editor && onExport ? (
        <Tooltip label="Export PDF" side="right">
          <button
            type="button"
            aria-label="Export PDF"
            className="flex h-[38px] items-center gap-3 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)]"
            onClick={onExport}
          >
            <span className="grid size-[17px] place-items-center text-[11px]">PDF</span>
            <span className="fs-rail-label truncate">Export PDF</span>
          </button>
        </Tooltip>
      ) : null}
      <span className="flex-1" />
      <Tooltip label={themeLabel} side="right">
        <button
          type="button"
          aria-label={themeLabel}
          className="flex h-[38px] items-center gap-3 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)]"
          onClick={toggleTheme}
        >
          {theme === "dark" ? <Sun aria-hidden size={17} strokeWidth={1.8} /> : <Moon aria-hidden size={17} strokeWidth={1.8} />}
          <span className="fs-rail-label truncate">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>
      </Tooltip>
      <Tooltip label={expanded ? "Collapse sidebar" : "Expand sidebar"} side="right">
        <button
          type="button"
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          className="flex h-[38px] items-center gap-3 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--studio-text-secondary)] hover:bg-[var(--studio-hover)]"
          onClick={toggle}
        >
          {expanded ? <PanelLeftClose aria-hidden size={17} strokeWidth={1.8} /> : <PanelLeftOpen aria-hidden size={17} strokeWidth={1.8} />}
          <span className="fs-rail-label truncate">{expanded ? "Collapse" : "Expand"}</span>
        </button>
      </Tooltip>
      <Link href="/app/billing" aria-label={creditLabel ?? "Credits"} className="flex h-[34px] items-center gap-2.5 px-2.5 text-[12px] text-[var(--studio-muted)]">
        <CreditCard aria-hidden size={16} strokeWidth={1.8} />
        <span className="fs-rail-label truncate">{creditLabel ?? "Credits"}</span>
      </Link>
      {account}
    </aside>
  );
}
