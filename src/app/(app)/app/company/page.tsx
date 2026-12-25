import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CompanyPageEditor } from "@/components/app/public-page-editor";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { readAccountProfile } from "@/lib/account";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { emptyCompanyPage, readOwnerPublicPages } from "@/lib/public-pages";
import { listBrochures } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Company Page · Foliostead",
};

export default function CompanyDashboardPage() {
  return (
    <>
      <PageHeader title="Company Page" />
      <main className={mainClass}>
        <MobileTitle title="Company Page" />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading Company Page</p>}>
            <SignedInCompany />
          </Suspense>
        ) : (
          <CompanyPageEditor
            persist={false}
            companyName=""
            phone=""
            email=""
            logoSrc=""
            books={[]}
            initial={emptyCompanyPage()}
            publicPath=""
          />
        )}
      </main>
    </>
  );
}

async function SignedInCompany() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  const user = await currentUser();
  if (!sql) {
    return (
      <CompanyPageEditor persist={false} companyName="" phone="" email="" logoSrc="" books={[]} initial={emptyCompanyPage()} publicPath="" />
    );
  }
  const pages = await readOwnerPublicPages(sql, userId).catch(async () => ({
    profile: await readAccountProfile(sql, userId),
    books: await listBrochures(sql, userId).catch(() => []),
    companyPage: emptyCompanyPage(),
    companyUrl: "",
  }));
  const profile = pages.profile;
  return (
    <CompanyPageEditor
      persist
      companyName={profile?.companyName || ""}
      phone={profile?.contactPhone || ""}
      email={profile?.contactEmail || user?.primaryEmailAddress?.emailAddress || ""}
      logoSrc={profile?.logoSrc || ""}
      books={pages.books}
      initial={pages.companyPage}
      publicPath={pages.companyUrl}
    />
  );
}
