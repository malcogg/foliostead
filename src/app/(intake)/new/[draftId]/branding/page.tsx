import { redirect } from "next/navigation";
import { Suspense } from "react";
import { loadIntakeDraft } from "@/lib/brochure-page";

export default function BrandingPage({ params }: { params: Promise<{ draftId: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading branding</p>}>
      <BrandingBody params={params} />
    </Suspense>
  );
}

async function BrandingBody({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const session = await loadIntakeDraft(draftId);
  redirect(`/app/brochures/${session.draft.id}/edit`);
  return null;
}
