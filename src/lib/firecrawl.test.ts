import { describe, expect, it } from "vitest";
import { isBlockedSource } from "./source-blocklist";
import { firecrawlConfigured } from "./firecrawl";

describe("firecrawl import guards", () => {
  it("blocks the four listing portals before any paid scrape", () => {
    expect(isBlockedSource("https://www.zillow.com/homedetails/1")).toBe(true);
    expect(isBlockedSource("https://www.realtor.com/realestateandhomes-detail/1")).toBe(true);
    expect(isBlockedSource("https://www.redfin.com/FL/x")).toBe(true);
    expect(isBlockedSource("https://www.homes.com/property/x")).toBe(true);
    expect(isBlockedSource("https://www.prefabricated.co/simplify-further-tiny-homes/16ft-studio")).toBe(false);
  });

  it("does not treat a missing key as configured", () => {
    const previous = process.env.FIRECRAWL_API_KEY;
    delete process.env.FIRECRAWL_API_KEY;
    expect(firecrawlConfigured()).toBe(false);
    if (previous) process.env.FIRECRAWL_API_KEY = previous;
  });
});
