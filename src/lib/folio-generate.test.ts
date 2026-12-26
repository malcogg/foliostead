import { describe, expect, it } from "vitest";
import { emptyBrand, emptyFacts, type BrochureDraft } from "./brochure-draft";
import { pagesFromFolioJson } from "./folio-generate";
import { factsFromPrompt, lockFacts } from "./folio-facts";
import { sanitizePastedSource } from "./sanitize-pasted-source";

const draft: BrochureDraft = {
  id: "local",
  streetAddress: "1420 Ocean Blvd #8B",
  city: "Palm Beach, FL",
  price: "$4,850,000",
  kind: "draft-local",
  status: "draft",
  sourceKind: "manual",
  sourceUrl: "",
  rightsConfirmed: true,
  facts: { ...emptyFacts, beds: "3", baths: "3.5", sqft: "2940", description: "Atlantic sunrise views." },
  photos: [
    { id: "p1", name: "Arrival", chapter: "Arrival", cover: true, src: "https://abc.public.blob.vercel-storage.com/a.webp" },
    { id: "p2", name: "Living", chapter: "Living", cover: false, src: "https://abc.public.blob.vercel-storage.com/b.webp" },
    { id: "p3", name: "Kitchen", chapter: "Kitchen", cover: false, src: "https://abc.public.blob.vercel-storage.com/c.webp" },
  ],
  brand: { ...emptyBrand, companyName: "Owner Co", contactName: "Ada" },
  style: {
    layout: "wide",
    format: "flipbook",
    design: "editorial",
    theater: true,
    links: true,
    wide: true,
    chapters: true,
    readingLight: true,
    dragTurn: true,
    photoMotion: true,
    matchingPdf: true,
  },
  pages: [],
};

describe("folio generate mapping", () => {
  it("maps only real uploaded photo ids and ignores invented urls", () => {
    const pages = pagesFromFolioJson(draft, {
      pages: [
        { layout: "cover", heading: "Ocean Boulevard", photoIds: ["p1", "https://evil.example/fake.jpg"], body: ["Atlantic sunrise views."] },
        { layout: "duo", heading: "Rooms", photoIds: ["p2", "p3"] },
        { layout: "back", heading: "See it in person.", photoIds: ["p1"] },
      ],
    });
    expect(pages?.some((page) => page.photos.some((photo) => photo.src.includes("evil.example")))).toBe(false);
    expect(pages?.[0]?.photos[0]?.photoId).toBe("p1");
    expect(pages?.[1]?.photos.map((photo) => photo.photoId)).toEqual(["p2", "p3"]);
  });

  it("does not copy a fact that is absent from the prompt and stored facts", () => {
    const locked = lockFacts({
      prompt: "Luxury editorial residence",
      current: draft.facts,
      price: draft.price,
      streetAddress: draft.streetAddress,
      city: draft.city,
      proposed: { beds: "9", price: "$1" },
    });
    expect(locked.facts.beds).toBe("3");
    expect(locked.price).toBe("$4,850,000");
  });

  it("seeds generate facts from the cleaned subject listing, not portal chrome", () => {
    const prompt = sanitizePastedSource(`Skip main navigation
Back to search
Zestimate® $9,999,999
1420 Ocean Blvd #8B
$4,850,000
3 beds 3.5 baths 2,940 sqft
Nearby homes
9 Other St
$1
Equal Housing Opportunity`);
    const seeded = factsFromPrompt(prompt, emptyFacts, "");
    expect(seeded.price).toBe("$4,850,000");
    expect(seeded.facts.beds).toBe("3");
    expect(prompt).not.toMatch(/Zestimate/i);
    expect(prompt).not.toMatch(/Nearby homes/i);
  });
});
