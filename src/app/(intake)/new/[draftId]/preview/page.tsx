import type { Metadata } from "next";
import { Suspense } from "react";
import { PreviewStep } from "@/components/intake/preview-step";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Preview · Foliostead",
};

export default function PreviewPage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading preview</p>}>
      <PreviewBody params={params} />
    </Suspense>
  );
}

async function PreviewBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const session = await loadIntakeDraft(draftId);
  return <PreviewStep persist={session.persist} draft={session.draft} />;
}
