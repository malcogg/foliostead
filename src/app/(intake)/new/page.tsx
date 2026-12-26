import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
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
  const startQuery = typeof query.q === "string" ? query.q : "";
  if (!clerkConfigured()) {
    return <SourceStart persist={false} signedIn={false} failed={failed} startQuery={startQuery} />;
  }
  const { userId } = await auth();
  if (userId) {
    const params = new URLSearchParams();
    if (failed) params.set("state", "failed");
    if (startQuery) params.set("q", startQuery);
    const suffix = params.toString();
    redirect(suffix ? `/app/new?${suffix}` : "/app/new");
  }
  return <SourceStart persist={false} signedIn={false} failed={failed} startQuery={startQuery} />;
}
