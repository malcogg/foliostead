import type { BrochureDraft, DraftPatch } from "./brochure-draft";
import { designBibleForStyle } from "./design-bible";
import type { EditorPage } from "./editor-pages";
import { pagesFromFolioJson } from "./folio-generate";
import { lockFacts } from "./folio-facts";
import { mockFolioBrochurePatch, type FolioPatch } from "./folio-mock";
import { xaiChatJson, xaiConfigured } from "./xai";

function asRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

export async function editFolioBrochure(input: {
  prompt: string;
  draft: BrochureDraft;
  pages: EditorPage[];
  pageIndex: number;
}): Promise<FolioPatch> {
  if (!xaiConfigured()) return mockFolioBrochurePatch(input.prompt, input.draft, input.pages);
  const result = await xaiChatJson([
    { role: "system", content: designBibleForStyle(input.draft.style) },
    {
      role: "user",
      content: JSON.stringify({
        task: "edit",
        prompt: input.prompt,
        pageIndex: input.pageIndex,
        streetAddress: input.draft.streetAddress,
        city: input.draft.city,
        price: input.draft.price,
        facts: input.draft.facts,
        photos: input.draft.photos.map((photo) => ({ id: photo.id, chapter: photo.chapter, name: photo.name })),
        pages: input.pages.map((page) => ({
          id: page.id,
          layout: page.layout,
          heading: page.heading.text,
          kicker: page.kicker.text,
          body: page.body.map((slot) => slot.text),
          photoIds: page.photos.map((photo) => photo.photoId),
        })),
      }),
    },
  ]);
  if (!result.ok) return mockFolioBrochurePatch(input.prompt, input.draft, input.pages);
  const row = asRecord(result.json);
  const locked = lockFacts({
    prompt: `${input.prompt} ${input.draft.facts.description} ${input.draft.streetAddress} ${input.draft.price}`,
    current: input.draft.facts,
    price: input.draft.price,
    streetAddress: input.draft.streetAddress,
    city: input.draft.city,
    proposed: row ?? undefined,
  });
  const nextDraft = { ...input.draft, facts: locked.facts, price: locked.price, streetAddress: locked.streetAddress, city: locked.city };
  const pages = pagesFromFolioJson(nextDraft, result.json) ?? input.pages;
  const patch: DraftPatch = {
    facts: locked.facts,
    price: locked.price,
    streetAddress: locked.streetAddress,
    city: locked.city,
    pages,
  };
  return {
    summary: typeof row?.summary === "string" && row.summary.trim() ? row.summary.trim().slice(0, 240) : "Folio updated this brochure.",
    patch,
    pages,
  };
}
