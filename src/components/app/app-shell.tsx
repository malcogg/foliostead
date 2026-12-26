"use client";

import { CreditCard, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { MobileAppChrome } from "@/components/app/mobile-app-chrome";
import { Sidebar, type SideGroup, type SideItem } from "@/components/ui/sidebar";
import { formatCredits } from "@/lib/credits";
import { sampleBalance } from "@/lib/demo/fixtures";
import { demoNav, iconFor } from "@/lib/demo/nav";

const AFTER_PUBLISH = new Set(["leads", "analytics", "company", "agent"]);

function itemsFor(group: "workspace" | "public" | "account", hasPublished: boolean) {
  return demoNav
    .filter((item) => item.ready && item.group === group)
    .filter((item) => hasPublished || !AFTER_PUBLISH.has(item.id))
    .map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      icon: iconFor(item.id),
    }));
}

export function AppShell({
  children,
  account = null,
  mobileAccount = null,
  creditLabel,
  hasPublished = false,
}: {
  children: React.ReactNode;
  account?: React.ReactNode;
  mobileAccount?: React.ReactNode;
  creditLabel?: string;
  hasPublished?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const editor = pathname.startsWith("/app/brochures/") && pathname.endsWith("/edit");
  const groups: SideGroup[] = [
    { label: "", items: itemsFor("workspace", hasPublished) },
    { label: "Public pages", items: itemsFor("public", hasPublished) },
    { label: "Account", items: itemsFor("account", hasPublished) },
  ];
  const current = demoNav.find((item) => {
    if (!item.ready) return false;
    if (item.href === pathname) return true;
    return item.id === "brochures" && editor;
  });
  const footer: SideItem[] = [
    { id: "credits", label: creditLabel ?? formatCredits(sampleBalance.credits).label, href: "/app/billing", icon: CreditCard },
  ];

  if (editor) {
    return (
      <div data-studio className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[var(--studio-bg)] font-dm text-[15px] leading-normal text-[var(--studio-text)]">
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-app)] font-dm text-[15px] leading-normal text-ink min-[769px]:bg-paper">
      <Sidebar
        className="max-[768px]:hidden"
        groups={groups}
        footer={footer}
        account={account}
        create={
          <Link href="/app/new" className={appButtonClass("accent", "sm") + " mx-1 mb-2 w-[calc(100%-8px)]"}>
            <Plus aria-hidden size={15} strokeWidth={2} />
            Create brochure
          </Link>
        }
        currentId={current?.id ?? ""}
        open={open}
        onOpenChange={setOpen}
      />
      <div id="app-main" className="flex min-w-0 flex-1 flex-col max-[768px]:pt-[52px]">
        <MobileAppChrome account={mobileAccount} hasPublished={hasPublished} />
        <div className="flex min-h-0 flex-1 flex-col bg-paper max-[768px]:rounded-t-[20px] max-[768px]:pb-24">{children}</div>
      </div>
    </div>
  );
}
