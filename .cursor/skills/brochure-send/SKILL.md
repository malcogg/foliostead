---
name: brochure-send
description: Locked email for sharing a Foliostead brochure with someone. Use when sending a brochure by email, saving a brochure share, changing the send field, or deciding what a brochure email includes.
---

# Brochure send

One pipeline. The viewer field, `src/lib/brochure-send.ts`, and this skill stay on the same words.

## Order

1. The visitor types one email address and presses send.
2. Save a share row, then send the email.
3. If either step fails, leave the field open. Do not show "Email sent".
4. If both succeed, close the field and show "Email sent".
5. Opening that confirmation clears it and shows an empty field, so the same brochure can go to someone else. Each address is its own row and its own email.

## What the row stores

- Brochure URL, the page they were on
- Recipient email
- Street address
- Price, when the page shows one
- Agent name, as printed on the brochure
- Time
- Status: saved, sent, or failed
- Provider id, after the send is accepted

Do not store a message the visitor typed. The field is only an address. Do not store the brochure pages, photos, or viewer controls.

## The email

Subject is the street address and nothing else.

Body, in this order:

1. Street address
2. Price, on its own line, and only when the brochure shows a price
3. The line "Open the brochure:" and the brochure URL
4. "Presented by" and the agent name
5. "Sent with Foliostead because someone shared this brochure with you."

The URL in the message is the same URL that was saved. From is Foliostead. Do not put the visitor's address in From.

Leave out photos, the QR card, page-turn controls, the request form, and any fact the brochure page does not already show. Do not add schools, mortgage numbers, distances, or a personal note.

## Example

Subject: `1660 S Highway A1A #122`

```
1660 S Highway A1A #122
$1,435,000

Open the brochure:
https://www.foliostead.app/b/EXAMPLE

Presented by Matthew Pfohl

Sent with Foliostead because someone shared this brochure with you.
```

## Not connected

Until `DATABASE_URL` and `RESEND_API_KEY` are both set, the send route answers `not_connected` and the field stays open. Do not imitate a successful send to finish the button. Reply-To on a share is the book's agent. A lead's Reply-To is the visitor.
