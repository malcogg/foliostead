import { redirect } from "next/navigation";
import { Suspense } from "react";
import { loadIntakeDraft } from "@/lib/brochure-page";

export default function PhotosPage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading photos</p>}>
      <PhotosBody params={params} />
    </Suspense>
  );
}

async function PhotosBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  await loadIntakeDraft(draftId);
  redirect(`/new/${draftId}/details`);
  return null;
}
