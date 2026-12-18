"use client";

import { CreditCard, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Sidebar, type SideGroup, type SideItem } from "@/components/ui/sidebar";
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

const footer: SideItem[] = [
  { id: "credits", label: sampleBalance.label, href: "/app/billing", icon: CreditCard },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = demoNav.find((item) => item.ready && item.href === pathname);

  return (
    <div className="flex min-h-screen bg-paper font-dm text-[15px] leading-normal text-ink">
      <Sidebar
        groups={groups}
        footer={footer}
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
        </header>
        {children}
      </div>
    </div>
  );
}
