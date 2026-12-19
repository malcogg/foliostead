import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { NotificationsView } from "@/components/app/notifications-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listNotices, type TenantNotice } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Notifications · Foliostead",
};

export default function NotificationsPage() {
  return (
    <>
      <PageHeader title="Notifications" />
      <main className={mainClass}>
        <MobileTitle title="Notifications" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading notifications</p>}>
            <SignedInNotifications />
          </Suspense>
        ) : (
          <NotificationsView />
        )}
      </main>
    </>
  );
}

async function SignedInNotifications() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  let notices: TenantNotice[] = [];
  if (sql) {
    try {
      notices = await listNotices(sql, userId);
    } catch {
      notices = [];
    }
  }
  return <NotificationsView owned={notices} persist />;
}
