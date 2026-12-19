"use client";

import { CreditCard, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Sidebar, type SideGroup, type SideItem } from "@/components/ui/sidebar";
import { formatCredits } from "@/lib/credits";
import { sampleBalance } from "@/lib/demo/fixtures";
import { demoNav, iconFor } from "@/lib/demo/nav";

const groups: SideGroup[] = [
  {
    label: "",
    items: demoNav
      .filter((item) => item.ready && item.group === "workspace")
      .map((item) => ({
        id: item.id,
        label: item.label,
        href: item.href,
        icon: iconFor(item.id),
      })),
  },
  {
    label: "Account",
    items: demoNav
      .filter((item) => item.ready && item.group === "account")
      .map((item) => ({
        id: item.id,
        label: item.label,
        href: item.href,
        icon: iconFor(item.id),
      })),
  },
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
  const current = demoNav.find((item) => item.ready && item.href === pathname);
  const footer: SideItem[] = [
    { id: "credits", label: creditLabel ?? formatCredits(sampleBalance.credits).label, href: "/app/billing", icon: CreditCard },
  ];

  return (
    <div className="flex min-h-screen bg-paper font-dm text-[15px] leading-normal text-ink">
      <Sidebar
        groups={groups}
        footer={footer}
        account={account}
        currentId={current?.id ?? ""}
        open={open}
        onOpenChange={setOpen}
      />
      <div id="app-main" className="flex min-w-0 flex-1 flex-col">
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
