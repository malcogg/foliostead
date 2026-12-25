import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SourceStart } from "@/components/intake/source-start";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "New brochure · Foliostead",
};

export default function NewBrochurePage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; tab?: string; q?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading</p>}>
      <NewBrochureBody searchParams={searchParams} />
    </Suspense>
  );
}

async function NewBrochureBody({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; tab?: string; q?: string }>;
}) {
  const query = await searchParams;
  const failed = query.state === "failed";
  const startTab = query.tab === "upload" || query.tab === "manual" || query.tab === "folio" ? query.tab : "link";
  const startQuery = typeof query.q === "string" ? query.q : "";
  if (!clerkConfigured()) {
    return <SourceStart persist={false} signedIn={false} failed={failed} startTab={startTab} startQuery={startQuery} />;
  }
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading</p>}>
      <SignedInStart failed={failed} startTab={startTab} startQuery={startQuery} />
    </Suspense>
  );
}

async function SignedInStart({
  failed,
  startTab,
  startQuery,
}: {
  failed: boolean;
  startTab: "link" | "upload" | "manual" | "folio";
  startQuery: string;
}) {
  const { userId } = await auth();
  return <SourceStart persist={Boolean(userId)} signedIn={Boolean(userId)} failed={failed} startTab={startTab} startQuery={startQuery} />;
}
