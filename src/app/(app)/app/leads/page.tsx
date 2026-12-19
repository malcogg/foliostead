import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LeadsView } from "@/components/app/leads-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listLeads, type TenantLead } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Leads · Foliostead",
};

export default function LeadsPage() {
  return (
    <>
      <PageHeader title="Leads" />
      <main className={mainClass}>
        <MobileTitle title="Leads" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading leads</p>}>
            <SignedInLeads />
          </Suspense>
        ) : (
          <LeadsView />
        )}
      </main>
    </>
  );
}

async function SignedInLeads() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  let leads: TenantLead[] = [];
  if (sql) {
    try {
      leads = await listLeads(sql, userId);
    } catch {
      leads = [];
    }
  }
  return <LeadsView ownedLeads={leads} />;
}
