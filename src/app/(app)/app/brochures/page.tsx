import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BrochuresEmpty } from "@/components/app/brochures-empty";
import { BrochuresList, type BrochureCard } from "@/components/app/brochures-list";
import { BrochuresPageBody } from "@/components/app/brochures-page-body";
import { FolioComposer } from "@/components/app/folio-composer";
import { PageDrop } from "@/components/app/page-drop";
import { appButtonClass, mainClass, MobileTitle } from "@/components/app/chrome";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import Link from "next/link";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listBrochures } from "@/lib/tenant";
import { formatCredits } from "@/lib/credits";
import { sampleBalance } from "@/lib/demo/fixtures";

export const metadata: Metadata = {
  title: "Brochures · Foliostead",
};

export default function BrochuresPage() {
  return (
    <>
      <header className="sticky top-0 z-20 hidden h-14 items-center gap-3 border-b border-line bg-paper px-7 min-[769px]:flex">
        <span className="text-[13px] text-muted">
          Foliostead / <b className="font-medium text-ink">Brochures</b>
        </span>
        <span className="flex-1" />
        <ThemeToggle />
        <span className="text-[12px] text-muted">/app/brochures</span>
        <span className="rounded-full border border-line bg-white px-2.5 py-1 text-[12px] font-semibold text-ink">{formatCredits(sampleBalance.credits).label}</span>
      </header>
      <main className={mainClass}>
        <div className="mb-5 hidden items-end justify-between gap-4 min-[769px]:flex">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Folio Studio</div>
            <h1 className="mt-1 font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em]">Brochures</h1>
            <p className="mt-1 max-w-[560px] text-[14px] text-muted">Start a new brochure with Folio, or pick up where you left off. Your first live preview draft is free; 1,000 credits publishes it.</p>
          </div>
          <Link href="/app/new" className={appButtonClass("accent", "sm")}>
            Create brochure
          </Link>
        </div>
        <MobileTitle
          title="Brochures"
          action={
            <Link href="/app/new" className={appButtonClass("accent", "sm")}>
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
