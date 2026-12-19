import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandingStep } from "@/components/intake/branding-step";
import { loadIntakeDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Branding · Foliostead",
};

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
  return <BrandingStep persist={session.persist} draft={session.draft} />;
}
