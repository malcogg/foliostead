"use client";

import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const crumbs: Record<string, { parent?: string; title: string; badge?: string }> = {
  "/app/brochures": { title: "Brochures" },
  "/app/new": { parent: "Brochures", title: "New brochure", badge: "Draft" },
  "/app/settings": { parent: "Studio", title: "Settings and team" },
  "/app/billing": { parent: "Studio", title: "Billing and credits" },
  "/app/company": { parent: "Studio", title: "Company Page" },
  "/app/agent": { parent: "Studio", title: "Agent Page" },
  "/app/analytics": { parent: "Studio", title: "Analytics" },
  "/app/leads": { parent: "Studio", title: "Leads" },
  "/app/notifications": { parent: "Studio", title: "Notifications" },
  "/app/brand": { parent: "Studio", title: "Brand kit" },
  "/app/3d-jobs": { parent: "Studio", title: "3D jobs" },
};

export function StudioTopBar({
  account = null,
  crumb,
  badge,
  center,
  actions,
}: {
  account?: React.ReactNode;
  crumb?: React.ReactNode;
  badge?: React.ReactNode;
  center?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const route = crumbs[pathname] ?? { title: "Studio" };

  return (
    <header
      data-studio-top
      className="hidden h-[54px] shrink-0 items-center gap-2.5 px-2 min-[769px]:flex"
    >
      {crumb ?? (
        <div className="flex min-w-0 items-center gap-2 text-[13px] text-[var(--studio-text-secondary)]">
          {route.parent ? (
            <>
              <span>{route.parent}</span>
              <span className="text-[var(--studio-text-muted)]">/</span>
            </>
          ) : null}
          <b className="truncate font-semibold text-[var(--studio-text)]">{route.title}</b>
        </div>
      )}
      {badge ??
        (route.badge ? (
          <span className="rounded-full border border-[var(--border-strong)] px-2 py-0.5 text-[11px] font-medium text-[var(--studio-text-secondary)]">
            {route.badge}
          </span>
        ) : null)}
      <span className="min-w-0 flex-1" />
      {center}
      {center ? <span className="min-w-0 flex-1" /> : null}
      {actions}
      <ThemeToggle className="size-8" />
      <span data-studio-avatar className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full">
        {account ?? (
          <span className="grid size-7 place-items-center rounded-full bg-[linear-gradient(135deg,#FF5A1F,#C8A96E)] text-[11px] font-bold text-[var(--studio-on-accent)]">
            F
          </span>
        )}
      </span>
    </header>
  );
}
