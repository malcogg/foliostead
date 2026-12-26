import type { BrochureDraft, DraftPhoto } from "./brochure-draft";
import { identityName, photoLabel } from "./brochure-facts";
import { designBibleForStyle } from "./design-bible";
import {
  emptySlot,
  pagesFromDraft,
  photoLimit,
  type EditorPage,
  type PageLayout,
} from "./editor-pages";
import { factsFromPrompt, lockFacts } from "./folio-facts";
import { sanitizePastedSource } from "./sanitize-pasted-source";
import { xaiChatJson, xaiConfigured } from "./xai";

const GENERATE_LAYOUTS = new Set<PageLayout>([
  "cover",
  "residence",
  "features",
  "essay",
  "duo",
  "trio",
  "hero",
  "spread",
  "back",
  "gallery",
]);

function listingPhotos(draft: BrochureDraft) {
  return draft.photos.filter((photo) => photo.src && photo.id);
}

function photoById(photos: DraftPhoto[], id: string) {
  return photos.find((photo) => photo.id === id) ?? null;
}

function editorPhoto(photo: DraftPhoto, caption: string) {
  return {
    photoId: photo.id,
    src: photo.src ?? "",
    caption: emptySlot(caption || photoLabel(photo)),
    showCaption: Boolean(caption),
    cropX: 50,
    cropY: 50,
    cropZoom: 1,
  };
}

function asRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "";
}

function densityLayout(count: number, fallback: PageLayout): PageLayout {
  if (count >= 3) return "trio";
  if (count === 2) return "duo";
  if (count === 1) return fallback === "cover" ? "cover" : "hero";
  return fallback;
}

function fillPagePhotos(page: EditorPage, unused: DraftPhoto[]): { page: EditorPage; unused: DraftPhoto[] } {
  const limit = photoLimit(page.layout);
  if (page.layout === "spread" || page.layout === "back" || page.layout === "cover") {
    return { page, unused };
  }
  const next = [...page.photos];
  const rest = [...unused];
  while (next.length < Math.min(limit, next.length + rest.length) && rest.length && next.length < limit) {
    if (page.layout === "essay" || page.layout === "hero" || page.layout === "residence") {
      if (next.length >= (page.layout === "residence" ? 2 : 1)) break;
    }
    const photo = rest.shift();
    if (!photo) break;
    next.push(editorPhoto(photo, photoLabel(photo)));
  }
  const layout = next.length !== page.photos.length ? densityLayout(next.length, page.layout) : page.layout;
  return { page: { ...page, layout, photos: next.slice(0, photoLimit(layout)) }, unused: rest };
}

/** Map model JSON onto EditorPages using only real uploaded photo ids. */
export function pagesFromFolioJson(draft: BrochureDraft, payload: unknown): EditorPage[] | null {
  const row = asRecord(payload);
  if (!row || !Array.isArray(row.pages) || row.pages.length === 0) return null;
  const photos = listingPhotos(draft);
  const used = new Set<string>();
  const identity = identityName(draft.brand);
  const address = draft.streetAddress.trim();
  const city = draft.city.trim();
  const pages: EditorPage[] = [];

  for (const [index, item] of row.pages.entries()) {
    const pageRow = asRecord(item);
    if (!pageRow) continue;
    const layoutRaw = clip(pageRow.layout, 20) as PageLayout;
    const layout = GENERATE_LAYOUTS.has(layoutRaw) ? layoutRaw : "essay";
    const ids = Array.isArray(pageRow.photoIds) ? pageRow.photoIds.filter((id): id is string => typeof id === "string") : [];
    const captions = Array.isArray(pageRow.captions) ? pageRow.captions : [];
    const shots = ids
      .map((id, photoIndex) => {
        const photo = photoById(photos, id);
        if (!photo || used.has(photo.id)) return null;
        used.add(photo.id);
        return editorPhoto(photo, clip(captions[photoIndex], 180) || photoLabel(photo));
      })
      .filter((photo): photo is NonNullable<typeof photo> => Boolean(photo?.src));
    const body = Array.isArray(pageRow.body)
      ? pageRow.body.map((line) => emptySlot(clip(line, 800))).filter((slot) => slot.text).slice(0, 8)
      : [];
    const stats = Array.isArray(pageRow.stats)
      ? pageRow.stats
          .map((stat) => {
            const statRow = asRecord(stat);
            if (!statRow) return null;
            const value = clip(statRow.value, 40);
            const label = clip(statRow.label, 40);
            if (!value || !label) return null;
            return { value: emptySlot(value), label: emptySlot(label) };
          })
          .filter((stat): stat is NonNullable<typeof stat> => Boolean(stat))
          .slice(0, 5)
      : [];
    pages.push({
      id: `p${index + 1}`,
      hidden: false,
      layout: shots.length ? layout : layout === "back" ? "back" : "text",
      headerLeft: emptySlot(identity),
      headerMid: emptySlot(clip(pageRow.kicker, 80) || city),
      headerRight: emptySlot(address),
      kicker: emptySlot(clip(pageRow.kicker, 80), { color: "accent" }),
      heading: emptySlot(clip(pageRow.heading, 180) || address),
      body,
      photos: shots.slice(0, photoLimit(layout)),
      stats,
      price: layout === "cover" ? emptySlot(draft.price, { color: "accent" }) : undefined,
    });
  }

  if (!pages.length) return null;
  let unused = photos.filter((photo) => !used.has(photo.id));
  const filled = pages.map((page) => {
    const next = fillPagePhotos(page, unused);
    unused = next.unused;
    return next.page;
  });
  if (filled[0] && filled[0].layout !== "cover") filled[0] = { ...filled[0], layout: "cover" };
  if (filled.length && filled[filled.length - 1]?.layout !== "back") {
    const fallback = pagesFromDraft(draft);
    const back = fallback[fallback.length - 1];
    if (back) filled.push({ ...back, id: `p${filled.length + 1}` });
  }
  return filled.filter((page) => page.layout === "text" || page.layout === "back" || page.photos.length > 0);
}

export async function generateFolioBook(draft: BrochureDraft, prompt: string): Promise<{ draft: BrochureDraft; pages: EditorPage[]; source: "grok" | "fallback" }> {
  const source = sanitizePastedSource(prompt);
  const seeded = factsFromPrompt(source, draft.facts, draft.price);
  const working: BrochureDraft = {
    ...draft,
    price: seeded.price,
    facts: seeded.facts,
    streetAddress: draft.streetAddress.trim() || source.trim().slice(0, 180) || draft.streetAddress,
  };
  const fallbackPages = pagesFromDraft(working);
  if (!xaiConfigured()) return { draft: working, pages: fallbackPages, source: "fallback" };

  const photos = listingPhotos(working).map((photo) => ({ id: photo.id, chapter: photo.chapter, name: photo.name }));
  const result = await xaiChatJson([
    { role: "system", content: designBibleForStyle(draft.style) },
    {
      role: "user",
      content: JSON.stringify({
        task: "generate",
        prompt: source,
        streetAddress: working.streetAddress,
        city: working.city,
        price: working.price,
        facts: working.facts,
        photos,
      }),
    },
  ]);
  if (!result.ok) return { draft: working, pages: fallbackPages, source: "fallback" };
  const locked = lockFacts({
    prompt: source,
    current: working.facts,
    price: working.price,
    streetAddress: working.streetAddress,
    city: working.city,
    proposed: asRecord(result.json) ?? undefined,
  });
  const nextDraft: BrochureDraft = {
    ...working,
    facts: locked.facts,
    price: locked.price,
    streetAddress: locked.streetAddress || working.streetAddress,
    city: locked.city || working.city,
  };
  const pages = pagesFromFolioJson(nextDraft, result.json);
  if (!pages?.length) return { draft: nextDraft, pages: pagesFromDraft(nextDraft), source: "fallback" };
  return { draft: nextDraft, pages, source: "grok" };
}
