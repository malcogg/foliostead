"use client";

import { FlagshipPage } from "@/components/brochure/flagship-page";
import type { BrochureDraft } from "@/lib/brochure-draft";
import type { EditorPage } from "@/lib/editor-pages";
import { FLAGSHIP_PAGE_CSS } from "@/lib/flagship-css";

export function PageThumb({
  page,
  pageNumber,
  pageCount,
  draft,
  sample,
  width = 80,
}: {
  page: EditorPage;
  pageNumber: number;
  pageCount: number;
  draft: BrochureDraft;
  sample: boolean;
  width?: number;
}) {
  const scale = width / 816;
  return (
    <span aria-hidden className="relative block overflow-hidden rounded bg-[#FBFAF7]" style={{ width, height: 1056 * scale }}>
      <style>{FLAGSHIP_PAGE_CSS}</style>
      <span className="absolute left-0 top-0 origin-top-left" style={{ width: 816, height: 1056, transform: `scale(${scale})` }}>
        <FlagshipPage page={page} pageNumber={pageNumber} pageCount={pageCount} draft={draft} sample={sample} active={false} />
      </span>
    </span>
  );
}
