import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { JobsView } from "@/components/app/jobs-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listAddonJobs, type TenantJob } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "3D jobs · Foliostead",
};

export default function JobsPage() {
  return (
    <>
      <PageHeader title="3D jobs" />
      <main className={mainClass}>
        <MobileTitle title="3D jobs" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading 3D jobs</p>}>
            <SignedInJobs />
          </Suspense>
        ) : (
          <JobsView />
        )}
      </main>
    </>
  );
}

async function SignedInJobs() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  let jobs: TenantJob[] = [];
  if (sql) {
    try {
      jobs = await listAddonJobs(sql, userId);
    } catch {
      jobs = [];
    }
  }
  return <JobsView ownedJobs={jobs} />;
}
