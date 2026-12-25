import type { BrochureDraft, DraftPatch } from "./brochure-draft";
import type { EditorPage } from "./editor-pages";

export type FolioPatch = {
  summary: string;
  patch: DraftPatch;
  pages?: EditorPage[];
};

function clip(value: string, max: number) {
  return value.trim().slice(0, max);
}

/** Local typed-patch preview. No model call and no network. */
export function mockFolioBrochurePatch(prompt: string, draft: BrochureDraft, pages: EditorPage[]): FolioPatch {
  const ask = clip(prompt, 240);
  const nextPages = pages.map((page, index) => {
    if (index !== 0 && page.layout !== "cover") return page;
    const heading = page.heading.text.trim() || draft.streetAddress || "Your listing";
    return {
      ...page,
      heading: { ...page.heading, text: heading },
    };
  });
  const description = draft.facts.description.trim()
    ? draft.facts.description
    : ask
      ? `${draft.streetAddress || "This listing"}. ${ask}`
      : draft.facts.description;
  return {
    summary: ask ? `Folio preview: ${ask}` : "Folio previewed a quieter headline and kept your facts.",
    patch: {
      facts: { ...draft.facts, description },
    },
    pages: nextPages,
  };
}

export function mockCompanyCopy(input: { companyName: string; brochureCount: number }) {
  const name = clip(input.companyName, 80) || "Your company";
  return {
    tagline: `${name} listings, presented as magazine brochures.`,
    about: `${name} publishes each listing as a brochure buyers can open, turn, and share.`,
    highlights: ["Published brochures", "Share links", "Print-ready pages"].slice(0, Math.max(1, input.brochureCount || 1)),
  };
}

export function mockAgentCopy(input: { name: string; companyName: string }) {
  const name = clip(input.name, 80) || "Your name";
  const company = clip(input.companyName, 80);
  return {
    headline: company ? `${name} · ${company}` : name,
    bio: company
      ? `${name} lists homes with ${company}. Each published brochure is on this page.`
      : `${name} publishes listing brochures on this page.`,
    highlights: ["Listing brochures", "Direct contact", "Share links"],
  };
}
