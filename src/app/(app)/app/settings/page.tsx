import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsView } from "@/components/app/settings-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { readCompany } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Settings · Foliostead",
};

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings and team" />
      <main className={mainClass}>
        <MobileTitle title="Settings and team" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading settings</p>}>
            <SignedInSettings />
          </Suspense>
        ) : (
          <SettingsView />
        )}
      </main>
    </>
  );
}

async function SignedInSettings() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const user = await currentUser();
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const sql = getSql();
  let company = "";
  if (sql) {
    try {
      company = (await readCompany(sql, userId))?.name ?? "";
    } catch {
      company = "";
    }
  }
  return <SettingsView profile={{ company, name, email, phone: "", sample: false }} />;
}
