import type { Metadata } from "next";
import { Suspense } from "react";
import { PhotoChapters } from "@/components/intake/photo-chapters";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Photos · Foliostead",
};

export default function PhotosPage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading photos</p>}>
      <PhotosBody params={params} />
    </Suspense>
  );
}

async function PhotosBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const session = await loadIntakeDraft(draftId);
  return <PhotoChapters persist={session.persist} draft={session.draft} />;
}
