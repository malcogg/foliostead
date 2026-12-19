import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsView } from "@/components/app/settings-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { readAccountProfile } from "@/lib/account";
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
  const clerkName = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "";
  const clerkEmail = user?.primaryEmailAddress?.emailAddress ?? "";
  const sql = getSql();
  let saved = null;
  let company = "";
  if (sql) {
    try {
      saved = await readAccountProfile(sql, userId);
      company = saved?.companyName || (await readCompany(sql, userId))?.name || "";
    } catch {
      saved = null;
      company = "";
    }
  }
  return (
    <SettingsView
      profile={{
        company,
        name: saved?.contactName || clerkName,
        email: saved?.contactEmail || clerkEmail,
        phone: saved?.contactPhone || "",
        sample: false,
        persist: true,
        industry: saved?.industry ?? "",
        timezone: saved?.timezone ?? "America/New_York",
        customDomain: saved?.customDomain ?? "",
        notify: saved?.notify,
      }}
    />
  );
}
