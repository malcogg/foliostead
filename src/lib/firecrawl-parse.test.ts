import { describe, expect, it } from "vitest";
import { parseImportPage, unwrapImageUrl } from "./firecrawl-parse";

const studioUrl = "https://www.prefabricated.co/simplify-further-tiny-homes/16ft-studio";

describe("parseImportPage", () => {
  it("reads the 16ft Studio builder page and drops related-model photos", () => {
    const review = parseImportPage({
      sourceUrl: studioUrl,
      markdown: `# STUDIO\n\n$23,000\n\n- Open studio · kitchenette · tiled shower · no loft\n- ~7,000 lb · F-150-class truck\n\n## About this tiny home\n\nOpen 16×8 studio on wheels — kitchenette, tiled shower, no loft.\n\nLake Butler, FL`,
      html: "",
      images: [
        "https://www.prefabricated.co/_next/image?url=%2Fimages%2Fsale-listings%2F16ft-studio-tiny-home-lake-butler-fl%2F04-exterior-rear.jpg&w=3840&q=75",
        "https://www.prefabricated.co/_next/image?url=%2Fimages%2Fsale-listings%2Frasa-tiny-home-lake-butler-fl%2F01-hero-dual-lofts.jpg&w=3840&q=75",
      ],
      metadata: {
        title: "STUDIO — Simplify Further Tiny Home | Prefabricated.co",
        ogTitle: "Simplify Further STUDIO",
        description: "Open 16×8 studio on wheels — kitchenette, tiled shower, no loft.",
        jsonLd: [
          {
            "@type": "Product",
            name: "Simplify Further STUDIO",
            description: "16-foot studio tiny home on wheels from Simplify Further Tiny Homes in Lake Butler, Florida.",
            image: [
              "https://www.prefabricated.co/images/sale-listings/16ft-studio-tiny-home-lake-butler-fl/04-exterior-rear.jpg",
              "https://www.prefabricated.co/images/sale-listings/16ft-studio-tiny-home-lake-butler-fl/07-kitchen.jpg",
            ],
            offers: { price: 23000, priceCurrency: "USD" },
          },
        ],
      },
    });
    expect(review.streetAddress).toBe("Simplify Further STUDIO");
    expect(review.price).toBe("$23,000");
    expect(review.city).toBe("Lake Butler, FL");
    expect(review.facts.beds).toBe("");
    expect(review.facts.features.some((item) => /kitchenette/i.test(item))).toBe(true);
    expect(review.photos.map((photo) => photo.url)).toEqual([
      "https://www.prefabricated.co/images/sale-listings/16ft-studio-tiny-home-lake-butler-fl/04-exterior-rear.jpg",
      "https://www.prefabricated.co/images/sale-listings/16ft-studio-tiny-home-lake-butler-fl/07-kitchen.jpg",
    ]);
  });

  it("reads Tulsi facts, About copy, grouped features, and listing photos only", () => {
    const review = parseImportPage({
      sourceUrl: "https://www.prefabricated.co/tiny-homes-for-sale/tulsi-used-tiny-home-lake-butler-fl",
      markdown: `Lake Butler · FL

# Tulsi Tiny Home

$33,000 used · 20×8 · full bed + twin loft · kitchenette

Sleeps 3160 sq ft2 bed1 bath2025excellent

- Used · $33,000 · maintained by Simplify Further
- 20 × 8 ft Tulsi · full main-floor bed · twin loft · sleeps about 3

## About this tiny home

Used Tulsi Tiny Home from Simplify Further Tiny Homes in Lake Butler, Florida. $33,000. Same 20×8 Tulsi layout as the shop model: full-size bed on the main floor, twin loft with ladder, kitchenette, and full bath with a 4 ft shower. Sleeps about three.

Kitchenette has a two-burner cooktop, apartment-size fridge, stainless sink, and butcher-block counter. Mini-split air conditioning.

Delivery is $3 per mile from Lake Butler. Land is not included.

## The property

### Layout

- 20 × 8 ft THOW · Tulsi layout
- Full-size bed on the main floor
- Twin loft with ladder

### Kitchen & bath

- Two-burner cooktop and apartment-size fridge
- 4 ft tiled shower, flush toilet, hot water

### Sale notes

- Used · listed June 2025 · maintained by Simplify Further
- Currently booked for short stays — delivery after the last booking

## Location details

- Built and shipped from Lake Butler, Florida 32054
- Delivery $3 per mile from Lake Butler

![Rasa](https://www.prefabricated.co/images/sale-listings/rasa-kirtan-tiny-home-lake-butler-fl/01.jpg)
![Vrinda](https://www.prefabricated.co/images/sale-listings/vrinda-tiny-home-lake-butler-fl/01-exterior-front.jpg)`,
      html: "",
      images: [
        "https://www.prefabricated.co/images/sale-listings/tulsi-used-tiny-home-lake-butler-fl/01.jpg",
        "https://www.prefabricated.co/images/sale-listings/tulsi-used-tiny-home-lake-butler-fl/02.jpg",
        "https://www.prefabricated.co/images/sale-listings/rasa-kirtan-tiny-home-lake-butler-fl/01.jpg",
        "https://www.prefabricated.co/images/sale-listings/vrinda-tiny-home-lake-butler-fl/01-exterior-front.jpg",
      ],
      metadata: {
        title: "Tulsi Tiny Home",
        jsonLd: [
          {
            "@type": "Product",
            name: "Tulsi Tiny Home",
            description: "$33,000 used · 20×8 · full bed + twin loft · kitchenette",
            additionalProperty: [{ name: "Square feet", value: "160" }],
            image: [
              "https://www.prefabricated.co/images/sale-listings/tulsi-used-tiny-home-lake-butler-fl/01.jpg",
              "https://www.prefabricated.co/images/sale-listings/tulsi-used-tiny-home-lake-butler-fl/02.jpg",
            ],
            offers: { price: 33000, priceCurrency: "USD" },
          },
        ],
      },
    });
    expect(review.streetAddress).toBe("Tulsi Tiny Home");
    expect(review.price).toBe("$33,000");
    expect(review.facts.beds).toBe("2");
    expect(review.facts.baths).toBe("1");
    expect(review.facts.sqft).toBe("160");
    expect(review.facts.built).toBe("");
    expect(review.facts.description).toContain("Kitchenette has a two-burner cooktop");
    expect(review.facts.description).not.toBe("$33,000 used · 20×8 · full bed + twin loft · kitchenette");
    expect(review.facts.features).toEqual(
      expect.arrayContaining([
        "20 × 8 ft THOW · Tulsi layout",
        "Two-burner cooktop and apartment-size fridge",
        "Used · listed June 2025 · maintained by Simplify Further",
        "Built and shipped from Lake Butler, Florida 32054",
      ]),
    );
    expect(review.photos.map((photo) => photo.url)).toEqual([
      "https://www.prefabricated.co/images/sale-listings/tulsi-used-tiny-home-lake-butler-fl/01.jpg",
      "https://www.prefabricated.co/images/sale-listings/tulsi-used-tiny-home-lake-butler-fl/02.jpg",
    ]);
  });

  it("keeps third-party CDN photos when fewer than two URLs contain the listing slug", () => {
    const review = parseImportPage({
      sourceUrl: "https://listings.example.com/homes/12",
      markdown: "# Oak Street\n\n$100,000\n\nLake Park, FL",
      html: "",
      images: [
        "https://cdn.example-photos.com/a1b2c3/front.jpg",
        "https://cdn.example-photos.com/a1b2c3/kitchen.jpg",
      ],
      metadata: { title: "Oak Street" },
    });
    expect(review.photos.map((photo) => photo.url)).toEqual([
      "https://cdn.example-photos.com/a1b2c3/front.jpg",
      "https://cdn.example-photos.com/a1b2c3/kitchen.jpg",
    ]);
  });

  it("splits concatenated Sleeps 3 and 160 sq ft when JSON-LD is absent", () => {
    const review = parseImportPage({
      sourceUrl: "https://www.prefabricated.co/tiny-homes-for-sale/tulsi-used-tiny-home-lake-butler-fl",
      markdown: "# Tulsi Tiny Home\n\nSleeps 3160 sq ft2 bed1 bath\n\nLake Butler, FL",
      html: "",
      images: [],
      metadata: { title: "Tulsi Tiny Home" },
    });
    expect(review.facts.sqft).toBe("160");
    expect(review.facts.sqft).not.toBe("3160");
    expect(review.facts.beds).toBe("2");
    expect(review.facts.baths).toBe("1");
  });

  it("does not treat a copyright year as the built year", () => {
    const review = parseImportPage({
      sourceUrl: "https://listings.example.com/homes/12",
      markdown: "# Oak Street\n\n$100,000\n\nLake Park, FL\n\nCopyright 2019",
      html: "",
      images: [],
      metadata: { title: "Oak Street" },
    });
    expect(review.facts.built).toBe("");
  });

  it("unwraps a Next image URL to the original file", () => {
    expect(
      unwrapImageUrl(
        "https://www.prefabricated.co/_next/image?url=%2Fimages%2Fsale-listings%2F16ft-studio-tiny-home-lake-butler-fl%2F04-exterior-rear.jpg&w=3840&q=75",
        studioUrl,
      ),
    ).toBe("https://www.prefabricated.co/images/sale-listings/16ft-studio-tiny-home-lake-butler-fl/04-exterior-rear.jpg");
  });
});
