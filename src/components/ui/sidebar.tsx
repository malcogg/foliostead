"use client";

import type { LucideIcon } from "lucide-react";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { Tooltip } from "./tooltip";
import { useToast } from "./toast";

export type SideItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  count?: number;
};

export type SideGroup = {
  label: string;
  items: SideItem[];
};

type SidebarProps = {
  groups: SideGroup[];
  footer?: SideItem[];
  account?: React.ReactNode;
  create?: React.ReactNode;
  currentId: string;
  preferCollapsed?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
};

const STORAGE_KEY = "fs-side";

export function Sidebar({ groups, footer = [], account = null, create = null, currentId, preferCollapsed = false, open, onOpenChange, className }: SidebarProps) {
  const toast = useToast();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [ready, setReady] = useState(false);
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const query = window.matchMedia("(max-width: 768px)");
    const apply = () => setMobile(query.matches);
    // Server HTML stays expanded. Storage and the viewport are applied after paint.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must not read localStorage during render
    if (stored === "collapsed" || (stored !== "expanded" && preferCollapsed)) setCollapsed(true);
    apply();
    query.addEventListener("change", apply);
    setReady(true);
    return () => query.removeEventListener("change", apply);
  }, [preferCollapsed]);

  useEffect(() => {
    const main = document.getElementById("app-main");
    const drawer = mobile && open;
    if (main) {
      if (drawer) main.setAttribute("inert", "");
      else main.removeAttribute("inert");
    }
    if (!drawer) return () => main?.removeAttribute("inert");

    const root = asideRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    root?.querySelector<HTMLElement>("button[aria-label='Close menu']")?.focus();

    function focusable() {
      if (!root) return [];
      return [...root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter(
        (el) => !el.hasAttribute("disabled"),
      );
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      main?.removeAttribute("inert");
      previous?.focus();
    };
  }, [open, mobile, onOpenChange]);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem(STORAGE_KEY, next ? "collapsed" : "expanded");
  }

  function onItemClick(event: React.MouseEvent<HTMLAnchorElement>, item: SideItem) {
    event.preventDefault();
    const here = `${window.location.pathname}${window.location.search}`;
    if (item.id === currentId || item.href === here) toast("You're on this page");
    else router.push(item.href);
    if (mobile) onOpenChange(false);
  }

  const hidden = mobile && !open;

  return (
    <>
    {mobile && open ? (
      <button
        type="button"
        aria-label="Dismiss menu"
        data-backdrop="true"
        className="fixed inset-0 z-20 bg-ink/45 min-[769px]:hidden"
        onClick={() => onOpenChange(false)}
      />
    ) : null}
    <aside
      ref={asideRef}
      id="app-menu"
      role={mobile && open ? "dialog" : undefined}
      aria-modal={mobile && open ? true : undefined}
      aria-label={mobile && open ? "Menu" : undefined}
      data-ready={ready ? "true" : "false"}
      data-collapsed={collapsed ? "true" : "false"}
      data-open={open ? "true" : "false"}
      hidden={hidden ? true : undefined}
      className={cn(
        "fs-side flex w-[216px] flex-col gap-0.5 border-r border-line bg-panel px-2.5 py-3 motion-reduce:transition-none",
        "min-[769px]:sticky min-[769px]:top-0 min-[769px]:h-screen",
        "max-[768px]:fixed max-[768px]:inset-y-0 max-[768px]:left-0 max-[768px]:z-30 max-[768px]:shadow-float",
        collapsed && "min-[769px]:w-[62px]",
        className,
      )}
    >
      <div className={cn("mb-3 flex min-h-[34px] items-center justify-between", collapsed && "min-[769px]:flex-col min-[769px]:gap-2")}>
        <button
          type="button"
          className="px-1.5 text-[16px] font-bold"
          aria-label="Foliostead"
          onClick={() => toast("You're on this page")}
        >
          {collapsed && !mobile ? "F" : "Foliostead"}
        </button>
        <div className="flex items-center gap-1">
          {mobile && open ? (
            <IconButton label="Close menu" side="right" onClick={() => onOpenChange(false)}>
              <X aria-hidden size={16} strokeWidth={1.8} />
            </IconButton>
          ) : null}
          {mobile ? null : (
          <IconButton
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            side={collapsed ? "right" : "bottom"}
            pressed={collapsed}
            onClick={toggleCollapsed}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden size={16} strokeWidth={1.8} />
            ) : (
              <PanelLeftClose aria-hidden size={16} strokeWidth={1.8} />
            )}
          </IconButton>
          )}
        </div>
      </div>
      {create && !(collapsed && !mobile) ? create : null}
      <nav className="flex flex-1 flex-col gap-0.5">
        {groups.map((group) => (
          <div key={group.label || "main"}>
            {group.label ? (
              <div
                className={cn(
                  "px-2.5 pb-1.5 pt-3.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted",
                  collapsed && "min-[769px]:mx-2 min-[769px]:my-2.5 min-[769px]:h-px min-[769px]:bg-line min-[769px]:p-0",
                )}
              >
                <span className={cn(collapsed && "min-[769px]:sr-only")}>{group.label}</span>
              </div>
            ) : null}
            {group.items.map((item) => (
              <SideLink
                key={item.id}
                item={item}
                current={item.id === currentId}
                collapsed={collapsed && !mobile}
                onClick={onItemClick}
              />
            ))}
          </div>
        ))}
      </nav>
      {account ? <div className="mt-auto flex justify-center px-1 pb-2">{account}</div> : null}
      {footer.length > 0 ? (
        <div className={cn("flex flex-col gap-0.5 border-t border-line pt-2", !account && "mt-auto")}>
          {footer.map((item) => (
            <SideLink
              key={item.id}
              item={item}
              current={item.id === currentId}
              collapsed={collapsed && !mobile}
              onClick={onItemClick}
            />
          ))}
        </div>
      ) : null}
    </aside>
    </>
  );
}

function SideLink({
  item,
  current,
  collapsed,
  onClick,
}: {
  item: SideItem;
  current: boolean;
  collapsed: boolean;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>, item: SideItem) => void;
}) {
  const Icon = item.icon;
  const link = (
    <a
      href={item.href}
      aria-label={item.label}
      aria-current={current ? "page" : undefined}
      onClick={(event) => onClick(event, item)}
      className={cn(
        "relative flex h-[38px] items-center gap-[11px] rounded-control border border-transparent px-2.5 text-[13.5px] font-medium text-ink-soft no-underline hover:bg-paper",
        current && "border-line bg-paper font-semibold text-ink",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon aria-hidden size={16} strokeWidth={1.8} />
      {collapsed ? null : <span className="truncate">{item.label}</span>}
      {item.count && !collapsed ? (
        <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[11px] text-white">
          {item.count}
        </span>
      ) : null}
      {item.count && collapsed ? (
        <span className="absolute right-[9px] top-2 size-[7px] rounded-full bg-accent" />
      ) : null}
    </a>
  );

  if (!collapsed) return link;
  return (
    <Tooltip label={item.label} side="right">
      {link}
    </Tooltip>
  );
}
