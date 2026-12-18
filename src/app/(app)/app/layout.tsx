import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AccountButton } from "@/components/app/account-button";
import { AppShell } from "@/components/app/app-shell";
import { Providers } from "@/components/ui/providers";
import { readCreditAccount } from "@/lib/credits";
import { getSql } from "@/lib/db";
import { clerkConfigured, paymentsConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Dashboard · Foliostead",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!clerkConfigured()) {
    return (
      <Providers>
        <AppShell>{children}</AppShell>
      </Providers>
    );
  }
  return (
    <Providers>
      <Suspense fallback={<AppShell creditLabel="Credits">{children}</AppShell>}>
        <SignedInShell>{children}</SignedInShell>
      </Suspense>
    </Providers>
  );
}

async function SignedInShell({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  let creditLabel: string | undefined;
  if (paymentsConfigured()) {
    const sql = getSql();
    if (sql) {
      try {
        creditLabel = (await readCreditAccount(sql, userId)).label;
      } catch {
        creditLabel = "Credits";
      }
    }
  }
  return (
    <AppShell creditLabel={creditLabel} account={<AccountButton />} mobileAccount={<AccountButton />}>
      {children}
    </AppShell>
  );
}
