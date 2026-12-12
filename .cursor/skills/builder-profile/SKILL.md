---
name: builder-profile
description: Layout and URL for a Foliostead builder company page. Use when building or changing a tiny-home, park-model, or prefab builder page, a model brochure on that page, or the /sf Simplify Further page.
---

# Builder profile

Same page as a company profile. The shipped sample is Simplify Further Tiny Homes at `/sf` (`public/sf/index.html`), using `public/alp/profile.css`. Do not invent a second layout.

A builder that only publishes models does not get an agent page. Do not add `/{company}/{person}`.

## URL

`/{company}` is the builder. The sample company code is `sf`. There is no agent segment. Tiffany and Michael are named on the 16ft Studio brochure. They do not get profile pages.

## The page

1. Top bar: Foliostead mark, a 1px vertical hairline, then the builder logo. The logo is the wordmark. Do not set a second copy of the company name beside it.
2. Banner photo and the company name.
3. Contact pills, separate, not one long bar. Phone is a `tel:` link. Email is visible, a `mailto:` link, and has a copy icon. Website is its own pill. The page URL is its own pill with a copy icon and no "Copy link" label.
4. Models, not a team. Each card is a photo, the price, the model name, the published specs, and the real open action. One button when the book is one link. Do not draw an agent row.
5. A short shop story from published facts, then the legal footer.

## The model brochure

The 16ft Studio book is kind `16ft` in `src/lib/flip-link.ts`. It is Simplify Further’s model, six pages. Open it with `data-flip="16ft"`. Do not mint a slug in the page. Do not publish a fixed `/b/` slug.

Harbor & Pine is a fictional brand kit on the same model. It is not a second builder and it does not get this page.

## Facts already on the 16ft Studio brochure

Use these. Do not add a fact that is not on that brochure.

- Simplify Further Tiny Homes, Lake Butler, FL 32615
- 16ft Studio, $23,000
- 16 × 8 ft, about 7,000 lb, 50-amp, delivery $3 a mile from Lake Butler
- (321) 747-3778, info@prefabricated.co, prefabricated.co
- NOAH is not stated. Leave it off.

## Do not add

An agent page, a team grid, WhatsApp, years in business, or a second model. Do not call the sample the builder’s own site.
