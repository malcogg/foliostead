---
name: agent-profile
description: Layout, URL, and what an agent can change on a Foliostead agent profile. Use when building or changing an agent page, profile photo, banner, bio, or /alp agent URL.
---

# Agent profile

The shipped samples are `/alp/danny-oconnell` and `/alp/matthew-pfohl`. Same stylesheet as the company page, `public/alp/profile.css`. A builder that only publishes models does not get this page. Use the builder-profile skill.

## URL

`/{company}/{agent}`. The sample is `alp` plus the agent's name. A dashboard may later change the last segment. Do not reuse the company path for one agent.

## The page

1. Same top bar as the company page: Foliostead mark, hairline, brokerage logo. A team link back to the company page.
2. Banner photo.
3. Profile photo, 168px, overlapping the banner by about 68px, with a paper edge. The name and the small title sit on the page under the banner, beside the photo, not on top of the photo.
4. Role line: brokerage and place.
5. Bio. It spans the content column, the same left and right edges as the contact pills. One bio per person, from facts already known. Do not share one bio across agents.
6. Contact pills, separate. Phone is a `tel:` link. Email is visible, a `mailto:` link, and a copy icon. The profile URL is its own pill with a copy icon.
7. That agent's brochures, with the real open actions from the brochure-3d skill.
8. Legal footer. Do not put 425 S Beach Rd #7R on an agent page. That home’s listing broker of record is Carla Ann Christenson, One Sotheby's International Realty. Public samples are Matthew Pfohl’s two homes. Do not invent a listing for Danny O’Connell.

## What the agent can change later

On the dashboard, the profile editor is this page. Three things are editable:

- Banner, by clicking the banner
- Profile photo, by clicking the photo
- Bio text

Everything else is locked to the account and the brochures: name, brokerage, logo lockup, phone, email, brochure cards, prices, and the legal lines. The URL segment is a later control, not part of this first editor.

Do not invent years, sales volume, WhatsApp, or a specialty to fill the bio.
