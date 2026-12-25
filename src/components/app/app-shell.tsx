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

  if (editor) {
    return <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#09090B] font-dm text-[15px] leading-normal text-ink">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-[#09090B] font-dm text-[15px] leading-normal text-ink min-[769px]:bg-paper">
      <Sidebar
        className="max-[768px]:hidden"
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
        open={open}
        onOpenChange={setOpen}
      />
      <div id="app-main" className="flex min-w-0 flex-1 flex-col max-[768px]:pt-[52px]">
        <MobileAppChrome account={mobileAccount} />
        <div className="flex min-h-0 flex-1 flex-col bg-paper max-[768px]:rounded-t-[20px] max-[768px]:pb-24">{children}</div>
      </div>
    </div>
  );
}
