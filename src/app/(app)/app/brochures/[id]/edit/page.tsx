import type { Metadata } from "next";
import { Suspense } from "react";
import { BrochureEditor } from "@/components/editor/brochure-editor";
import { FinishedBookEditor } from "@/components/editor/finished-book-editor";
import { loadEditorDraft } from "@/lib/brochure-page";
import { finishedBook } from "@/lib/finished-book";

export const metadata: Metadata = {
  title: "Brochure editor · Foliostead",
};

export default function BrochureEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ building?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading editor</p>}>
      <EditorBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditorBody({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ building?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const session = await loadEditorDraft(id);
  const book = finishedBook(session.draft.id);
  if (book) return <FinishedBookEditor draft={session.draft} book={book} />;
  return <BrochureEditor persist={session.persist} draft={session.draft} building={query.building === "1"} />;
}
