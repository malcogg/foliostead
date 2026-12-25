import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AgentPageEditor } from "@/components/app/public-page-editor";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { readAccountProfile } from "@/lib/account";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { emptyAgentPage, readOwnerPublicPages } from "@/lib/public-pages";
import { listBrochures } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Agent Page · Foliostead",
};

export default function AgentDashboardPage() {
  return (
    <>
      <PageHeader title="Agent Page" />
      <main className={mainClass}>
        <MobileTitle title="Agent Page" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading Agent Page</p>}>
            <SignedInAgent />
          </Suspense>
        ) : (
          <AgentPageEditor
            persist={false}
            name=""
            companyName=""
            phone=""
            email=""
            photoSrc=""
            books={[]}
            initial={emptyAgentPage()}
            publicPath=""
            companyPath=""
          />
        )}
      </main>
    </>
  );
}

async function SignedInAgent() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  const user = await currentUser();
  const clerkName = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "";
  if (!sql) {
    return (
      <AgentPageEditor
        persist={false}
        name={clerkName}
        companyName=""
        phone=""
        email=""
        photoSrc={user?.imageUrl || ""}
        books={[]}
        initial={emptyAgentPage()}
        publicPath=""
        companyPath=""
      />
    );
  }
  const pages = await readOwnerPublicPages(sql, userId).catch(async () => ({
    profile: await readAccountProfile(sql, userId),
    books: await listBrochures(sql, userId).catch(() => []),
    agentPage: emptyAgentPage(),
    agentUrl: "",
    companyUrl: "",
  }));
  const profile = pages.profile;
  return (
    <AgentPageEditor
      persist
      name={profile?.contactName || clerkName}
      companyName={profile?.companyName || ""}
      phone={profile?.contactPhone || ""}
      email={profile?.contactEmail || user?.primaryEmailAddress?.emailAddress || ""}
      photoSrc={profile?.headshotSrc || user?.imageUrl || ""}
      books={pages.books}
      initial={pages.agentPage}
      publicPath={pages.agentUrl}
      companyPath={pages.companyUrl}
    />
  );
}
