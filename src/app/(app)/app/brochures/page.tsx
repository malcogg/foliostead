import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BrochuresEmpty } from "@/components/app/brochures-empty";
import { BrochuresList, type BrochureCard } from "@/components/app/brochures-list";
import { BrochuresPageBody } from "@/components/app/brochures-page-body";
import { FolioComposer } from "@/components/app/folio-composer";
import { PageDrop } from "@/components/app/page-drop";
import { appButtonClass, mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import Link from "next/link";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listBrochures } from "@/lib/tenant";

export const metadata: Metadata = {
  title: "Brochures · Foliostead",
};

export default function BrochuresPage() {
  return (
    <>
      <PageHeader
        title="Brochures"
        action={
          <Link href="/new" className={appButtonClass("accent", "sm")}>
            Create brochure
          </Link>
        }
      />
      <main className={mainClass}>
        <MobileTitle
          title="Brochures"
          action={
            <Link href="/new" className={appButtonClass("accent", "sm")}>
              Create brochure
            </Link>
          }
        />
        {clerkConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading brochures</p>}>
            <SignedInBrochures />
          </Suspense>
        ) : (
          <BrochuresPageBody />
        )}
      </main>
    </>
  );
}

async function SignedInBrochures() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  let books: BrochureCard[] = [];
  if (sql) {
    try {
      books = (await listBrochures(sql, userId)).map((row) => ({
        id: row.id,
        address: row.address,
        city: row.city,
        price: row.price,
        pages: row.pages,
        status: row.status,
        photo: row.photo,
        flipSlug: row.flipSlug,
      }));
    } catch {
      books = [];
    }
  }
  if (books.length === 0) {
    return (
      <>
        <PageDrop />
        <BrochuresEmpty signedIn />
      </>
    );
  }
  return (
    <>
      <PageDrop />
      <div className="flex flex-col gap-4">
        <FolioComposer />
        <BrochuresList books={books} />
      </div>
    </>
  );
}
