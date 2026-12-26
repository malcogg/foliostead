import type { DraftFacts } from "./brochure-draft";

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

function grounded(candidate: string, sources: string[]) {
  const needle = candidate.trim().toLowerCase();
  if (!needle) return "";
  return sources.some((source) => source.toLowerCase().includes(needle)) ? candidate.trim() : "";
}

/** Copy a model fact only when that text already appears in the prompt, notes, or stored facts. */
export function lockFacts(input: {
  prompt: string;
  current: DraftFacts;
  price: string;
  streetAddress: string;
  city: string;
  proposed?: Partial<DraftFacts> & { price?: string; streetAddress?: string; city?: string };
}) {
  const sources = [
    input.prompt,
    input.current.description,
    input.current.beds,
    input.current.baths,
    input.current.sqft,
    input.price,
    input.streetAddress,
    input.city,
    ...input.current.features,
  ].filter(Boolean);
  const proposed = input.proposed ?? {};
  const facts: DraftFacts = { ...input.current };
  const beds = grounded(clip(proposed.beds, 40), sources);
  const baths = grounded(clip(proposed.baths, 40), sources);
  const sqft = grounded(clip(proposed.sqft, 40), sources);
  if (beds && !facts.beds) facts.beds = beds;
  if (baths && !facts.baths) facts.baths = baths;
  if (sqft && !facts.sqft) facts.sqft = sqft;
  const description = clip(proposed.description, 1200);
  if (description) facts.description = description;
  if (Array.isArray(proposed.features)) {
    const next = proposed.features.map((item) => clip(item, 80)).filter((item) => grounded(item, sources) || sources.some((source) => source.toLowerCase().includes(item.toLowerCase())));
    if (next.length) facts.features = next.slice(0, 12);
  }
  return {
    facts,
    price: grounded(clip(proposed.price, 40), sources) || input.price,
    streetAddress: grounded(clip(proposed.streetAddress, 180), sources) || input.streetAddress,
    city: grounded(clip(proposed.city, 120), sources) || input.city,
  };
}

export function factsFromPrompt(prompt: string, current: DraftFacts, price: string) {
  const facts = { ...current };
  if (!facts.description.trim()) facts.description = prompt.trim().slice(0, 1200);
  const beds = prompt.match(/(\d+(?:\.\d+)?)\s*(?:bed|beds|bedroom|bedrooms)\b/i);
  const baths = prompt.match(/(\d+(?:\.\d+)?)\s*(?:bath|baths|bathroom|bathrooms)\b/i);
  const sqft = prompt.match(/([\d,]+)\s*(?:sq\.?\s*ft|square feet)/i);
  const money = prompt.match(/\$[\d,]+(?:\.\d{2})?/);
  if (beds && !facts.beds) facts.beds = beds[1] ?? facts.beds;
  if (baths && !facts.baths) facts.baths = baths[1] ?? facts.baths;
  if (sqft && !facts.sqft) facts.sqft = (sqft[1] ?? "").replace(/,/g, "");
  return { facts, price: price.trim() || money?.[0] || price };
}
