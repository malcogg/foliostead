export const CREATE_INTENT_KEY = "fs-create-intent";

export type CreateIntent = {
  text: string;
  kind: "url" | "ask" | "files";
  fileNames: string[];
  sections: {
    nearby: boolean;
    specs: boolean;
    floorPlan: boolean;
    walk: boolean;
  };
};

export const defaultSections: CreateIntent["sections"] = {
  nearby: true,
  specs: true,
  floorPlan: false,
  walk: true,
};

export function emptyIntent(): CreateIntent {
  return { text: "", kind: "ask", fileNames: [], sections: { ...defaultSections } };
}

let cachedIntentRaw: string | null | undefined;
let cachedIntent: CreateIntent | null = null;

export function readStoredCreateIntent() {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(CREATE_INTENT_KEY);
  if (raw === cachedIntentRaw) return cachedIntent;
  cachedIntentRaw = raw;
  cachedIntent = readCreateIntent(raw);
  return cachedIntent;
}

export function subscribeCreateIntent() {
  return () => {};
}

export function readCreateIntent(raw: string | null): CreateIntent | null {
  if (!raw) return null;
  try {
    const row = JSON.parse(raw) as Partial<CreateIntent>;
    const text = typeof row.text === "string" ? row.text.slice(0, 2000) : "";
    const kind = row.kind === "url" || row.kind === "files" || row.kind === "ask" ? row.kind : "ask";
    const fileNames = Array.isArray(row.fileNames)
      ? row.fileNames.filter((name): name is string => typeof name === "string").slice(0, 24)
      : [];
    const sections = {
      nearby: row.sections?.nearby !== false,
      specs: row.sections?.specs !== false,
      floorPlan: row.sections?.floorPlan === true,
      walk: row.sections?.walk !== false,
    };
    if (!text && fileNames.length === 0) return null;
    return { text, kind, fileNames, sections };
  } catch {
    return null;
  }
}

export function intentKind(text: string, fileCount: number): CreateIntent["kind"] {
  if (fileCount > 0) return "files";
  if (/^https?:\/\//i.test(text.trim())) return "url";
  return "ask";
}

export function newBrochureHref(intent: CreateIntent | null) {
  if (!intent) return "/new";
  const params = new URLSearchParams();
  if (intent.kind === "url") params.set("tab", "link");
  else if (intent.kind === "files") params.set("tab", "upload");
  else params.set("tab", "folio");
  if (intent.text) params.set("q", intent.text.slice(0, 500));
  return `/new?${params.toString()}`;
}
