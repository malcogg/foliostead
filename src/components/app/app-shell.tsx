"use client";

import { CreditCard, Menu, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { IconButton } from "@/components/ui/icon-button";
import { Sidebar, type SideGroup, type SideItem } from "@/components/ui/sidebar";
import { formatCredits } from "@/lib/credits";
import { sampleBalance } from "@/lib/demo/fixtures";
import { demoNav, iconFor } from "@/lib/demo/nav";

function itemsFor(group: "workspace" | "public" | "account") {
  return demoNav
    .filter((item) => item.ready && item.group === group)
    .map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      icon: iconFor(item.id),
    }));
}

const groups: SideGroup[] = [
  { label: "", items: itemsFor("workspace") },
  { label: "Public pages", items: itemsFor("public") },
  { label: "Account", items: itemsFor("account") },
];

export function AppShell({
  children,
  account = null,
  mobileAccount = null,
  creditLabel,
}: {
  children: React.ReactNode;
  account?: React.ReactNode;
  mobileAccount?: React.ReactNode;
  creditLabel?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const editor = pathname.startsWith("/app/brochures/") && pathname.endsWith("/edit");
  const current = demoNav.find((item) => {
    if (!item.ready) return false;
    if (item.href === pathname) return true;
    return item.id === "brochures" && editor;
  });
  const footer: SideItem[] = [
    { id: "credits", label: creditLabel ?? formatCredits(sampleBalance.credits).label, href: "/app/billing", icon: CreditCard },
  ];

  return (
    <div className="flex min-h-screen bg-paper font-dm text-[15px] leading-normal text-ink">
      <Sidebar
        groups={groups}
        footer={footer}
        account={account}
        create={
          <Link href="/new" className={appButtonClass("accent", "sm") + " mx-1 mb-2 w-[calc(100%-8px)]"}>
            <Plus aria-hidden size={15} strokeWidth={2} />
            Create brochure
          </Link>
        }
        currentId={current?.id ?? ""}
        preferCollapsed={editor}
        open={open}
        onOpenChange={setOpen}
      />
      <div id="app-main" className={editor ? "flex h-dvh min-w-0 flex-1 flex-col overflow-hidden" : "flex min-w-0 flex-1 flex-col"}>
        <header className="flex h-[54px] items-center gap-2.5 border-b border-line bg-white px-4 min-[761px]:hidden">
          <IconButton label="Menu" aria-controls="app-menu" aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <span className="text-[16px] font-bold">Foliostead</span>
          {mobileAccount ? <div className="ml-auto">{mobileAccount}</div> : null}
        </header>
        {children}
      </div>
    </div>
  );
}
