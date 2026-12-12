---
name: foliostead
description: Turn a property listing into a hosted, lead-capturing brochure with Foliostead. Use when the user asks for a listing brochure, flipbook, or property page for their website, or wants to check brochure leads.
---

# Foliostead

> Draft. The MCP server is not live yet. Tool names below match the launch plan. A new workspace visit starts at 0 credits.

## The product
This is the only thing Foliostead makes. Every brochure, including every `generate_brochure` call once MCP is live, is this same set. Do not design a different viewer.

1. Magazine pages from the locked template, up to 20. Full-bleed photo spreads use one photo across two facing pages.
2. A PDF of those pages.
3. A browser flipbook of those pages: page-turn on a desktop, stacked pages on a phone, and the request-info form.
4. A 3D look-around on the photo spreads. It opens inside the spread. Drag to look around. Pills use only facts from the listing.

The template, the flipbook, and the 360 layer are the ones already in the project (`brochure-demo/templates/share.html.j2`, `flipbook-7r.html`, `build-interactive.py`). Use them for every brochure.

## Setup
1. The user creates an API key at foliostead.app (Dashboard → API keys / MCP) and sets caps.
2. Add the MCP server `https://foliostead.app/mcp` to your client with the key as a bearer token.

## Workflow
1. `import_listing(url)`: discover properties on the page, let the user pick one, then import it. Only use pages the user owns or has rights to.
2. `list_templates`: pick a template that suits the property (ask the user if unsure).
3. Write the brochure copy yourself (it is free when you write it; do not ask Foliostead for AI copy unless the user wants it).
4. `generate_brochure(..., quote: true)`: ALWAYS quote first. Show the user the credit total and wallet balance. Only proceed with the `confirm_token` after the user says yes.
5. `get_embed_code(brochure_id)`: give the user the hosted link and the one-line embed.
6. Later, `get_leads(brochure_id)`: summarise new leads for the user.

## Rules
- Never spend without a quote the user has approved when the total is above the key's confirm threshold.
- If a response includes `low_balance`, tell the user their wallet is low and how to add money.
- Prices: 15 credits per page, 1 credit = $0.01. Discover 9, import 16 per property, nearby places 66. A standard 10-page brochure is about 205 credits when you write the copy, about 281 with AI copy and nearby places. Free is capped at 10 pages. Pay as you go goes to 20.
- Never invent listing facts. Use only imported data and what the user tells you.
