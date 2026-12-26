import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SourceStart } from "@/components/intake/source-start";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "New brochure · Foliostead",
};

export default function AppNewBrochurePage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; q?: string }>;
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
  searchParams: Promise<{ state?: string; q?: string }>;
}) {
  const query = await searchParams;
  const failed = query.state === "failed";
  const startQuery = typeof query.q === "string" ? query.q : "";
  if (!clerkConfigured()) {
    return <SourceStart persist={false} signedIn={false} failed={failed} startQuery={startQuery} />;
  }
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading</p>}>
      <SignedInStart failed={failed} startQuery={startQuery} />
    </Suspense>
  );
}

async function SignedInStart({ failed, startQuery }: { failed: boolean; startQuery: string }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  return <SourceStart persist signedIn failed={failed} startQuery={startQuery} />;
}
