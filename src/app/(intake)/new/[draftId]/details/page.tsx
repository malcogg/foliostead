import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailsPhotosStep } from "@/components/intake/details-photos-step";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Details & Photos · Foliostead",
};

export default function DetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ draftId: string }>;
  searchParams: Promise<{ skipped?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading details</p>}>
      <DetailsBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DetailsBody({
  params,
  searchParams,
}: {
  params: Promise<{ draftId: string }>;
  searchParams: Promise<{ skipped?: string }>;
}) {
  const { draftId } = await params;
  const query = await searchParams;
  const skipped = Number(query.skipped);
  const skippedPhotos = Number.isInteger(skipped) && skipped > 0 && skipped <= 24 ? skipped : 0;
  const session = await loadIntakeDraft(draftId);
  return <DetailsPhotosStep persist={session.persist} draft={session.draft} skippedPhotos={skippedPhotos} />;
}
