import { describe, expect, it } from "vitest";
import { factsFromPrompt } from "./folio-facts";
import { emptyFacts } from "./brochure-draft";
import { sanitizePastedSource, sanitizePromptForFolio } from "./sanitize-pasted-source";

const FULL_PAGE_PASTE = `Skip main navigation
Buy
Rent
Sell
Get a mortgage
Find an agent
Manage rentals
Advertise
Get help
Back to search
SaveShareHide
1660 S Highway A1A #122
Palm Beach, FL 33480
$1,435,000
3 beds 3 baths 1,820 sqft
Built in 2018
12 days on Zillow
1,204 views
86 saves
Zestimate® $1,510,000
Get pre-qualified
NMLS #1820
An oceanfront condominium with a wraparound balcony, white oak floors, and a chef's kitchen that opens to the Atlantic sunrise.
Facts & features
Interior: quartz counters, Sub-Zero refrigeration
Year built: 2018
Taxes: $18,420 / year
Flood zone: AE
Walk Score 78 Bike Score 64
Nearby schools
Palm Beach Public Elementary
Conniston Middle
Listing provided by
Matthew Pfohl
Active Life Properties
Tour with a local agent
Contact a buyer's agent
Name
Email
By submitting this form I agree to the Terms of Use and Privacy Policy.
Report a problem
Compared to your recently viewed homes
88 Ocean Blvd
$2,100,000
5 beds 4 baths
Nearby homes
200 S Ocean Blvd
$980,000
2 beds 2 baths
Similar homes
9 Palm Way
$1,200,000
Local experts
Jane Broker
Nearby cities
West Palm Beach
Boca Raton
About
Zestimates
Trulia
StreetEasy
HotPads
© Zillow
Equal Housing Opportunity
CREA
TREC`;

describe("sanitize pasted listing source", () => {
  it("strips portal chrome, forms, competing homes, and legal footers while keeping subject facts", () => {
    const cleaned = sanitizePastedSource(FULL_PAGE_PASTE);
    expect(cleaned).toContain("1660 S Highway A1A #122");
    expect(cleaned).toContain("Palm Beach, FL 33480");
    expect(cleaned).toContain("$1,435,000");
    expect(cleaned).toContain("3 beds 3 baths 1,820 sqft");
    expect(cleaned).toContain("Built in 2018");
    expect(cleaned).toContain("wraparound balcony");
    expect(cleaned).toContain("Facts & features");
    expect(cleaned).toContain("Year built: 2018");
    expect(cleaned).toContain("Taxes: $18,420 / year");
    expect(cleaned).toContain("Flood zone: AE");
    expect(cleaned).toContain("Walk Score 78 Bike Score 64");
    expect(cleaned).toContain("Nearby schools");
    expect(cleaned).toContain("Palm Beach Public Elementary");
    expect(cleaned).toContain("Matthew Pfohl");
    expect(cleaned).toContain("Active Life Properties");

    expect(cleaned).not.toMatch(/Skip main navigation/i);
    expect(cleaned).not.toMatch(/Back to search/i);
    expect(cleaned).not.toMatch(/SaveShareHide/i);
    expect(cleaned).not.toMatch(/days on Zillow/i);
    expect(cleaned).not.toMatch(/Zestimate/i);
    expect(cleaned).not.toMatch(/Get pre-qualified/i);
    expect(cleaned).not.toMatch(/NMLS/i);
    expect(cleaned).not.toMatch(/Contact a buyer's agent/i);
    expect(cleaned).not.toMatch(/Terms of Use/i);
    expect(cleaned).not.toMatch(/Report a problem/i);
    expect(cleaned).not.toMatch(/Nearby homes/i);
    expect(cleaned).not.toMatch(/Similar homes/i);
    expect(cleaned).not.toMatch(/Compared to your recently viewed homes/i);
    expect(cleaned).not.toMatch(/Local experts/i);
    expect(cleaned).not.toMatch(/Nearby cities/i);
    expect(cleaned).not.toMatch(/88 Ocean Blvd/);
    expect(cleaned).not.toMatch(/\$2,100,000/);
    expect(cleaned).not.toMatch(/Equal Housing Opportunity/i);
    expect(cleaned).not.toMatch(/© Zillow/i);
    expect(cleaned).not.toMatch(/StreetEasy/i);
    expect(cleaned).not.toMatch(/HotPads/i);
    expect(cleaned).not.toMatch(/Trulia/i);
  });

  it("passes ordinary owner notes through untouched", () => {
    const notes = "3 bed oceanfront condo with a wraparound balcony. Ask Folio to keep the gold rules.";
    expect(sanitizePastedSource(notes)).toBe(notes);
  });

  it("seeds listing facts from the subject home, not a Zestimate or nearby price", () => {
    const cleaned = sanitizePromptForFolio(FULL_PAGE_PASTE, 4000);
    const seeded = factsFromPrompt(cleaned, emptyFacts, "");
    expect(seeded.price).toBe("$1,435,000");
    expect(seeded.facts.beds).toBe("3");
    expect(seeded.facts.baths).toBe("3");
    expect(seeded.facts.sqft).toBe("1820");
    expect(cleaned.length).toBeLessThanOrEqual(4000);
  });
});
