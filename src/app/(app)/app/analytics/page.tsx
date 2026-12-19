import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AnalyticsView } from "@/components/app/analytics-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listBrochures, listViewEvents, summarizeAnalytics, type TenantBrochure, type TenantViewEvent } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Analytics · Foliostead",
};

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Analytics" />
      <main className={mainClass}>
        <MobileTitle title="Analytics" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading analytics</p>}>
            <SignedInAnalytics />
          </Suspense>
        ) : (
          <AnalyticsView />
        )}
      </main>
    </>
  );
}

async function SignedInAnalytics() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  let books: TenantBrochure[] = [];
  let events: TenantViewEvent[] = [];
  if (sql) {
    try {
      books = await listBrochures(sql, userId);
      events = await listViewEvents(sql, userId);
    } catch {
      books = [];
      events = [];
    }
  }
  return <AnalyticsView books={books} live={summarizeAnalytics(events)} events={events} />;
}
