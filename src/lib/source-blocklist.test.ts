import { describe, expect, it } from "vitest";
import { isBlockedSource, readHttpUrl } from "./source-blocklist";

describe("isBlockedSource", () => {
  it("blocks the four listing hosts and their subdomains", () => {
    expect(isBlockedSource("https://www.zillow.com/homedetails/1")).toBe(true);
    expect(isBlockedSource("HTTPS://ZILLOW.COM/x")).toBe(true);
    expect(isBlockedSource("https://www.realtor.com/realestateandhomes-detail/1")).toBe(true);
    expect(isBlockedSource("https://redfin.com/FL/x")).toBe(true);
    expect(isBlockedSource("https://www.homes.com/property/x")).toBe(true);
    expect(isBlockedSource("https://photos.zillow.com/x")).toBe(true);
    expect(isBlockedSource("zillow.com.")).toBe(true);
  });

  it("allows a page the customer owns", () => {
    expect(isBlockedSource("https://www.activelifeproperties.com/listing/220-lake-shore-dr-1008")).toBe(false);
    expect(isBlockedSource("https://example.com/zillow.com")).toBe(false);
    expect(isBlockedSource("not a url")).toBe(false);
  });
});

describe("readHttpUrl", () => {
  it("accepts http and https links", () => {
    expect(readHttpUrl("https://example.com/listing")).toBe("https://example.com/listing");
    expect(readHttpUrl("example.com/listing")).toBe("https://example.com/listing");
  });

  it("rejects other schemes", () => {
    expect(readHttpUrl("javascript:alert(1)")).toBeNull();
    expect(readHttpUrl("")).toBeNull();
  });

  it("does not treat decimals, abbreviations, or sentences as links", () => {
    expect(readHttpUrl("3.5")).toBeNull();
    expect(readHttpUrl("ft.")).toBeNull();
    expect(readHttpUrl("3.5 bath, 2,940 sq ft.")).toBeNull();
    expect(
      readHttpUrl("Turn this into a luxury editorial residence page for 1420 Ocean Blvd #8B, Palm Beach FL — $4,850,000, 3 bed, 3.5 bath, 2,940 sq ft."),
    ).toBeNull();
  });
});
