export type VellumMapFacts = {
  address: string;
  city: string;
  nearby: string[];
};

export function clipMapLabel(value: string, max: number) {
  const text = value.trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function vellumMapFacts(facts: VellumMapFacts) {
  return {
    address: clipMapLabel(facts.address, 28),
    city: clipMapLabel(facts.city, 28),
    nearby: facts.nearby.map((item) => clipMapLabel(item, 26)).filter(Boolean).slice(0, 3),
  };
}
