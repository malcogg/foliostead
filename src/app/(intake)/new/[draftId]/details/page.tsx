import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailsPhotosStep } from "@/components/intake/details-photos-step";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Details & Photos · Foliostead",
};

export default function DetailsPage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading details</p>}>
      <DetailsBody params={params} />
    </Suspense>
  );
}

async function DetailsBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const session = await loadIntakeDraft(draftId);
  return <DetailsPhotosStep persist={session.persist} draft={session.draft} />;
}
