"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppAskFolio } from "@/components/app/app-ask-folio";
import { MobileAppChrome } from "@/components/app/mobile-app-chrome";
import { StudioShellRail } from "@/components/app/studio-shell-rail";
import { StudioTopBar } from "@/components/app/studio-top-bar";
import { formatCredits } from "@/lib/credits";
import { sampleBalance } from "@/lib/demo/fixtures";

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
  const editor = pathname.startsWith("/app/brochures/") && pathname.endsWith("/edit");
  const [askOpen, setAskOpen] = useState(true);
  const credits = creditLabel ?? formatCredits(sampleBalance.credits).label;

  return (
    <div data-studio className="flex h-dvh min-h-0 overflow-hidden bg-[var(--bg-app)] font-dm text-[15px] leading-normal text-[var(--studio-text)]">
      <StudioShellRail editor={editor} creditLabel={credits} hasPublished={hasPublished} />
      <div id="app-main" className="flex min-w-0 flex-1 flex-col p-0 min-[769px]:pr-2.5 min-[769px]:pb-2.5 max-[768px]:pt-[52px]">
        {editor ? null : <MobileAppChrome account={mobileAccount} hasPublished={hasPublished} />}
        {editor ? (
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        ) : (
          <>
            <StudioTopBar account={account} />
            <div className="flex min-h-0 flex-1 gap-2.5">
              <div
                data-stage
                className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto rounded-[20px] border border-[var(--border-subtle)] bg-[var(--studio-stage)] shadow-[0_24px_60px_-30px_rgba(0,0,0,.45)] max-[768px]:rounded-t-[20px] max-[768px]:rounded-b-none max-[768px]:border-0 max-[768px]:pb-24"
              >
                {children}
              </div>
              <div className="hidden min-h-0 min-[769px]:flex min-[769px]:self-stretch">
                {askOpen ? (
                  <AppAskFolio open={askOpen} onClose={() => setAskOpen(false)} />
                ) : (
                  <button
                    type="button"
                    className="mt-2 h-8 rounded-[8px] px-2 text-[12.5px] font-medium text-[var(--studio-text)]"
                    onClick={() => setAskOpen(true)}
                  >
                    Ask Folio
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
