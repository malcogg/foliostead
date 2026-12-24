import type { Metadata } from "next";
import { Suspense } from "react";
import { StyleStep } from "@/components/intake/style-step";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Format & Style · Foliostead",
};

export default function StylePage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading style</p>}>
      <StyleBody params={params} />
    </Suspense>
  );
}

async function StyleBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const session = await loadIntakeDraft(draftId);
  return <StyleStep persist={session.persist} draft={session.draft} />;
}
