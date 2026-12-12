---
name: company-profile
description: Layout and URL for a Foliostead company profile. Use when building or changing a brokerage page, office page, team page, or /alp company page.
---

# Company profile

The shipped sample is Active Life Properties at `/alp` (`public/alp/index.html`, `public/alp/profile.css`). A later brokerage uses the same page with its own facts. Do not invent a second layout. A builder that only publishes models uses the builder-profile skill and does not get an agent page.

## URL

`/{company}` is the office. Agents hang off it: `/{company}/{agent}`. The sample company code is `alp`. Agents will be able to change their own last segment from the dashboard later. Do not put an agent at a company URL. `/a/active-life` is the old Danny URL and is not the pattern.

## The page

1. Top bar: Foliostead mark, a 1px vertical hairline, then the brokerage logo. The brokerage logo is the wordmark. Do not set a second copy of the company name beside it.
2. Banner photo and the company name.
3. Contact pills, separate, not one long bar. Office phone is a `tel:` link. Email is visible, a `mailto:` link, and has a copy icon. Website is its own pill. The page URL is its own pill with a copy icon and no "Copy link" label.
4. Team. Each card is a headshot, name, one true line, phone, and a link to that agent's page.
5. Finished brochures. Photo, price, address, beds and baths, the agent, and the real open actions. One button when page-turn and 3D are the same book. Two buttons only when the links are actually different.
6. A short office story from published facts, then the legal footer.

## Do not add

WhatsApp, years, sales volume, or a specialty line that was not published. Do not call the sample an official brokerage site. Do not scrape listing portals for the team or the photos.
