const PORTAL_MARKERS = [
  /skip main navigation/i,
  /back to search/i,
  /save\s*share\s*hide/i,
  /days on zillow/i,
  /zestimate/i,
  /get pre-qualified/i,
  /nmls\s*#/i,
  /tour with a local agent/i,
  /contact a buyer's agent/i,
  /report a problem/i,
  /compared to your recently viewed homes/i,
  /\bnearby homes\b/i,
  /\bsimilar homes\b/i,
  /\blocal experts\b/i,
  /\bnearby cities\b/i,
  /equal housing opportunity/i,
  /©\s*zillow/i,
  /\bstreet\s*easy\b/i,
  /\bhotpads\b/i,
  /\btrulia\b/i,
];

const NAV_LINE =
  /^(buy|rent|sell|get a mortgage|find an agent|manage rentals|advertise|get help|sign in|join|log in|saved homes|shop rentals)$/i;

const CHROME_LINE =
  /^(skip main navigation|back to search|savesharehide|save|share|hide|more|overview)$/i;

const METRIC_LINE =
  /(\d+\s+days on zillow|\d[\d,]*\s+views|\d[\d,]*\s+saves|zestimate®?|get pre-qualified|nmls\s*#|tour with a local agent|report a problem)/i;

const COMPETING_HEADING =
  /^(compared to your recently viewed homes|nearby homes|similar homes|local experts|nearby cities|homes for you|recently sold nearby)\b/i;

const KEEP_HEADING =
  /^(facts\s*&\s*features|price history|schools|neighborhood|climate|getting around|listing provided by|listed by|brokered by|property details|interior|construction|financial|hoa|lot)\b/i;

const FOOTER_HEADING =
  /^(about(?:\s+zillow)?|zestimates|trulia|streeteasy|hotpads|crea|trec|equal housing opportunity)$/i;

const FORM_HEADING =
  /^(contact a buyer's agent|request a tour|see this home|schedule a tour)\b/i;

const LEGAL_LINE =
  /(by submitting|i agree to|privacy policy|terms of use|consent to receive|message and data rates|equal housing opportunity|©\s*\d{4}\s*zillow|all rights reserved)/i;

function markerCount(text: string) {
  return PORTAL_MARKERS.reduce((count, marker) => count + (marker.test(text) ? 1 : 0), 0);
}

function looksLikePortalPaste(text: string) {
  return markerCount(text) >= 2;
}

function isKeepHeading(line: string) {
  return KEEP_HEADING.test(line) || /^(schools|nearby schools)\b/i.test(line);
}

function cutCompetingAndFooter(lines: string[]) {
  const kept: string[] = [];
  let skipping: "competing" | "form" | "footer" | null = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (!skipping) kept.push("");
      continue;
    }
    if (FOOTER_HEADING.test(trimmed) || /^©/.test(trimmed)) {
      skipping = "footer";
      continue;
    }
    if (skipping === "footer") continue;
    if (COMPETING_HEADING.test(trimmed)) {
      skipping = "competing";
      continue;
    }
    if (FORM_HEADING.test(trimmed)) {
      skipping = "form";
      continue;
    }
    if (skipping === "form" && (isKeepHeading(trimmed) || trimmed.length > 80 || /\$[\d,]+/.test(trimmed) || /\d+\s*beds?\b/i.test(trimmed))) {
      skipping = null;
    }
    if (skipping && isKeepHeading(trimmed)) skipping = null;
    if (skipping) continue;
    kept.push(line);
  }
  return kept;
}

function dropChromeLines(lines: string[]) {
  return lines.filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return true;
    if (NAV_LINE.test(trimmed) || CHROME_LINE.test(trimmed)) return false;
    if (METRIC_LINE.test(trimmed) && trimmed.length < 80) return false;
    if (LEGAL_LINE.test(trimmed)) return false;
    if (/^https?:\/\/(www\.)?(zillow|realtor|redfin|homes|trulia|streeteasy|hotpads)\./i.test(trimmed)) return false;
    return true;
  });
}

function collapseBlankLines(lines: string[]) {
  const out: string[] = [];
  for (const line of lines) {
    if (!line.trim()) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      continue;
    }
    out.push(line.replace(/[ \t]+$/g, ""));
  }
  while (out.length && out[0] === "") out.shift();
  while (out.length && out[out.length - 1] === "") out.pop();
  return out;
}

/**
 * Deterministic pre-cleaner for text the user already pasted.
 * Never fetches a listing URL. Ordinary notes pass through unchanged.
 */
export function sanitizePastedSource(raw: string) {
  if (typeof raw !== "string" || !raw) return raw;
  if (!looksLikePortalPaste(raw)) return raw;
  const lines = raw.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").split("\n");
  const cleaned = collapseBlankLines(dropChromeLines(cutCompetingAndFooter(lines))).join("\n").trim();
  return cleaned || raw;
}

export function sanitizePromptForFolio(prompt: string, max: number) {
  return sanitizePastedSource(prompt).trim().slice(0, max);
}
