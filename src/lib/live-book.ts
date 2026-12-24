import { readLiveDraftBySlug, type BrochureDraft } from "./brochure-draft";
import type { Sql } from "./db";
import { resolveEditorPages, type EditorPage } from "./editor-pages";
import { readDraftFlipLink, readFlipLink } from "./flip-link";

export type LiveBook = {
  slug: string;
  draft: BrochureDraft;
  pages: EditorPage[];
};

export function visibleLivePages(draft: BrochureDraft) {
  return resolveEditorPages(draft).filter((page) => !page.hidden);
}

/** Version-1 slugs stay on the static flip files. Version-2 slugs open only a live row. */
export async function readLiveBook(sql: Sql | null, slug: string): Promise<LiveBook | null> {
  if (!sql || !slug) return null;
  try {
    if (readFlipLink(slug)) return null;
    if (!readDraftFlipLink(slug)) return null;
  } catch {
    return null;
  }
  try {
    const draft = await readLiveDraftBySlug(sql, slug);
    if (!draft) return null;
    const pages = visibleLivePages(draft);
    if (!pages.length) return null;
    return { slug, draft, pages };
  } catch {
    return null;
  }
}
