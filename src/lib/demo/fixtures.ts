/** Sample rows for the dashboard. Not Neon, and not a saved or charged account. */

export const sampleAgent = {
  company: "Active Life Properties, LLC",
  name: "Matthew Pfohl",
  phone: "561.529.0054",
  email: "mpfohl@activelifeproperties.com",
  photo: "/assets/agents/matthew.webp",
  logo: "/assets/brand/active-life.webp",
} as const;

export const sampleBrochure = {
  id: "lake-shore-1008",
  address: "220 Lake Shore DR #1008",
  city: "Lake Park, FL",
  cityLine: "Lake Park, FL 33403",
  price: "$1,895,000",
  pages: 15,
  status: "live" as const,
  photo: "/assets/listings/lake-shore-1008/living.webp",
  coverKicker: "Lake Park, Florida · Nautilus 220",
  coverMark: "#1008",
};

export const sampleBalance = {
  credits: 584,
  dollars: "$5.84",
  label: "584 credits",
} as const;

/** Ledger lines from mockup 18, labeled sample so they are not a charge history. */
export const sampleActivity = [
  { id: "publish", when: "Today", what: "Publish · #1008", amount: "−456" },
  { id: "grant", when: "Today", what: "Free monthly credits", amount: "+200" },
  { id: "pack", when: "Today", what: "Sample · $10 pack", amount: "+1,000" },
  { id: "host", when: "Daily", what: "Hosting · #1008", amount: "−2 / day" },
  { id: "lead", when: "Yesterday", what: "Sample · lead line", amount: "−11" },
] as const;

export const sampleReceipts = [
  { id: "r1", when: "Today", what: "Sample · $10.00" },
  { id: "r2", when: "Nov 28", what: "Sample · $20.00" },
] as const;

export const activeLifeColors = {
  paper: "#FBFAF7",
  ink: "#101B3A",
  accent: "#B08D4C",
  muted: "#5E6B66",
} as const;

export const foliosteadColors = {
  paper: "#F6F5F1",
  ink: "#0C0D0F",
  accent: "#FF5A1F",
  muted: "#6B6E73",
} as const;

export type BrandColors = { paper: string; ink: string; accent: string; muted: string };
