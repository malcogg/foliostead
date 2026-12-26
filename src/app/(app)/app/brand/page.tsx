import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BrandKitEditor, BrandKitProvider, BrandSaveButton } from "@/components/app/brand-kit-editor";
import { mainClass, MobileTitle } from "@/components/app/chrome";
import { readAccountProfile } from "@/lib/account";
import { getSql } from "@/lib/db";
import { foliosteadColors } from "@/lib/demo/fixtures";
import { clerkConfigured } from "@/lib/payments";
import { readCompany } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Brand kit · Foliostead",
};

export default function BrandPage() {
  if (!clerkConfigured()) {
    return (
      <BrandKitProvider>
        <main className={mainClass}>
          <div className="mb-4 hidden justify-end min-[769px]:flex">
            <BrandSaveButton />
          </div>
          <MobileTitle title="Brand kit" action={<BrandSaveButton />} />
          <BrandKitEditor />
        </main>
      </BrandKitProvider>
    );
  }
  return (
    <Suspense fallback={<p className="text-[13px] text-muted">Loading brand kit</p>}>
      <SignedInBrand />
    </Suspense>
  );
}

async function SignedInBrand() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const user = await currentUser();
  const clerkName = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "";
  const clerkEmail = user?.primaryEmailAddress?.emailAddress ?? "";
  const sql = getSql();
  let company = "";
  let saved = null;
  if (sql) {
    try {
      saved = await readAccountProfile(sql, userId);
      company = saved?.companyName || (await readCompany(sql, userId))?.name || "";
    } catch {
      saved = null;
      company = "";
    }
  }
  const profile = {
    company,
    name: saved?.contactName || clerkName,
    email: saved?.contactEmail || clerkEmail,
    phone: saved?.contactPhone || "",
    sample: false,
    persist: true,
    colors: saved?.colors ?? foliosteadColors,
    lockBrand: saved?.lockBrand ?? true,
    agentsEditContact: saved?.agentsEditContact ?? true,
    logoSrc: saved?.logoSrc ?? "",
    headshotSrc: saved?.headshotSrc ?? "",
  };
  return (
    <BrandKitProvider profile={profile}>
      <main className={mainClass}>
        <div className="mb-4 hidden justify-end min-[769px]:flex">
          <BrandSaveButton />
        </div>
        <MobileTitle title="Brand kit" action={<BrandSaveButton />} />
        <BrandKitEditor profile={profile} />
      </main>
    </BrandKitProvider>
  );
}
