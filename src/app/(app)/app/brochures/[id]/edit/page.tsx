import type { Metadata } from "next";
import { Suspense } from "react";
import { BrochureEditor } from "@/components/editor/brochure-editor";
import { loadEditorDraft } from "@/lib/brochure-page";

export const metadata: Metadata = {
  title: "Brochure editor · Foliostead",
};

export default function BrochureEditorPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading editor</p>}>
      <EditorBody params={params} />
    </Suspense>
  );
}

async function EditorBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await loadEditorDraft(id);
  return <BrochureEditor persist={session.persist} draft={session.draft} />;
}
