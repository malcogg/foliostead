import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BrandKitEditor, BrandSaveButton } from "@/components/app/brand-kit-editor";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { readCompany } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Brand kit · Foliostead",
};

export default function BrandPage() {
  return (
    <>
      <PageHeader title="Brand kit" action={<BrandSaveButton />} />
      <main className={mainClass}>
        <MobileTitle title="Brand kit" action={<BrandSaveButton />} />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading brand kit</p>}>
            <SignedInBrand />
          </Suspense>
        ) : (
          <BrandKitEditor />
        )}
      </main>
    </>
  );
}

async function SignedInBrand() {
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
  return <BrandKitEditor profile={{ company, name, email, phone: "", sample: false }} />;
}
