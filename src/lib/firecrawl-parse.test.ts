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

  it("unwraps a Next image URL to the original file", () => {
    expect(
      unwrapImageUrl(
        "https://www.prefabricated.co/_next/image?url=%2Fimages%2Fsale-listings%2F16ft-studio-tiny-home-lake-butler-fl%2F04-exterior-rear.jpg&w=3840&q=75",
        studioUrl,
      ),
    ).toBe("https://www.prefabricated.co/images/sale-listings/16ft-studio-tiny-home-lake-butler-fl/04-exterior-rear.jpg");
  });
});
