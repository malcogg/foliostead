import type { Metadata } from "next";
import { Suspense } from "react";
import { FactsForm } from "@/components/intake/facts-form";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Check the facts · Foliostead",
};

export default function DetailsPage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading facts</p>}>
      <DetailsBody params={params} />
    </Suspense>
  );
}

async function DetailsBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const session = await loadIntakeDraft(draftId);
  return <FactsForm persist={session.persist} draft={session.draft} />;
}
