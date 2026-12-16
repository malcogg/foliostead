#!/usr/bin/env python3
"""User-flow tree + event catalog -> events.json, events.csv, mindmap.html"""
import json, csv, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CH = ["Email", "In-app toast/alert", "Modal/popup", "Push/SMS (optional)", "System/background job", "Analytics event"]
USER_FACING = CH[:4]

# id, parent, label, screen file (optional), kind
N = [
 ("root", None, "Foliostead user flow", "", "root"),
 ("start", "root", "Start points", "", "group"),
 ("s_link", "start", "Homepage: paste listing link", "00-homepage.html", "start"),
 ("s_upload", "start", "Homepage: upload photos", "01-start.html", "start"),
 ("s_ref", "start", "Shared brochure viewer (referral)", "11-publish.html", "start"),
 ("s_return", "start", "Returning agent signs in", "12-brochures.html", "start"),
 ("s_mcp", "start", "AI agent via MCP (later)", "", "start"),
 ("s_guide", "start", "Capture guide / pricing visit", "00b-capture-guide.html", "start"),
 ("intake", "root", "Intake 01–08 (anonymous draft)", "", "group"),
 ("i01", "intake", "01 Source", "01-start.html", "step"),
 ("i01_bad", "i01", "Unsupported source (Zillow etc.)", "01e-import-failed.html", "fail"),
 ("i02", "intake", "02 Import", "02-import.html", "step"),
 ("i02_ok", "i02", "Import succeeded", "03-review.html", "ok"),
 ("i02_fail", "i02", "Import failed / blocked / timeout", "01e-import-failed.html", "fail"),
 ("i03", "intake", "03 Review details", "03-review.html", "step"),
 ("i03_miss", "i03", "Missing facts / no floor plan file", "03-review.html", "warn"),
 ("i04", "intake", "04 Photos & story", "04-photos.html", "step"),
 ("i04_q", "i04", "Low-quality photos flagged", "04e-photo-issues.html", "warn"),
 ("i05", "intake", "05 Branding / brand kit", "05-branding.html", "step"),
 ("i06", "intake", "06 Style & presentation toggles", "06-style.html", "step"),
 ("i07", "intake", "07 Add-ons", "07-addons.html", "step"),
 ("i07_360", "i07", "360° panoramas added", "07-addons.html", "ok"),
 ("i07_3d", "i07", "3D walk capture uploaded", "07-addons.html", "ok"),
 ("i08", "intake", "08 Preview flipbook + PDF", "08-preview.html", "step"),
 ("i08_drop", "i08", "Draft abandoned", "", "warn"),
 ("acct", "root", "Account + checkout 09–10", "", "group"),
 ("a09", "acct", "09 Sign up (gate)", "09-account.html", "step"),
 ("a09_verify", "a09", "Email verification", "09-account.html", "ok"),
 ("a09_drop", "a09", "Sign-up abandoned", "", "warn"),
 ("a10", "acct", "10 Checkout / add credits", "10-checkout.html", "step"),
 ("a10_ok", "a10", "Payment succeeded", "11-publish.html", "ok"),
 ("a10_fail", "a10", "Payment failed", "10e-payment-failed.html", "fail"),
 ("pub", "root", "11 Publish & share", "11-publish.html", "group"),
 ("p_link", "pub", "Brochure published (/b/ link minted)", "11-publish.html", "ok"),
 ("p_pdf", "pub", "PDF render done / failed", "11-publish.html", "step"),
 ("p_email", "pub", "Brochure emailed to a client", "11-publish.html", "step"),
 ("p_share", "pub", "Link / QR / embed / social copied", "11-publish.html", "step"),
 ("life", "root", "Post-publish lifecycle", "", "group"),
 ("l_view", "life", "Brochure viewed (open alert)", "15-analytics.html", "step"),
 ("l_lead", "life", "Lead captured (request info)", "14-leads.html", "ok"),
 ("l_show", "life", "Showing requested", "14-leads.html", "ok"),
 ("l_follow", "life", "Follow-ups day 1 · 3 · 7 · 14", "14-leads.html", "step"),
 ("l_3d", "life", "3D job", "17-3d-jobs.html", "group"),
 ("l_3d_draft", "l_3d", "Draft scene ready", "17-3d-jobs.html", "ok"),
 ("l_3d_ready", "l_3d", "Refined scene live in book", "17-3d-jobs.html", "ok"),
 ("l_3d_reshoot", "l_3d", "Capture needs re-shoot", "17-3d-jobs.html", "warn"),
 ("l_3d_fail", "l_3d", "3D job failed", "17-3d-jobs.html", "fail"),
 ("l_digest", "life", "Weekly performance digest", "20-notifications.html", "step"),
 ("l_edit", "life", "Edit / price change / re-render", "13-editor.html", "step"),
 ("l_views_cap", "life", "View allowance reached", "18-billing.html", "warn"),
 ("l_sold", "life", "Listing sold / under contract / archive", "13-editor.html", "step"),
 ("bill", "root", "Billing lifecycle", "18-billing.html", "group"),
 ("b_free", "bill", "Monthly free credits added", "18-billing.html", "ok"),
 ("b_low", "bill", "Low balance", "18-billing.html", "warn"),
 ("b_zero", "bill", "Balance at zero (hosting pauses)", "18-billing.html", "fail"),
 ("b_refill", "bill", "Auto-refill succeeded / failed", "18-billing.html", "step"),
 ("b_plan", "bill", "Paid plan renew / fail (if plans added)", "18-billing.html", "step"),
 ("team", "root", "Account & team", "19-settings.html", "group"),
 ("t_invite", "team", "Team member invited / joined", "19-settings.html", "step"),
 ("t_reset", "team", "Password reset / new sign-in", "19-settings.html", "step"),
 ("t_delete", "team", "Account or data deletion request", "19-settings.html", "step"),
]

E = "Email"; T = "In-app toast/alert"; M = "Modal/popup"; P = "Push/SMS (optional)"; S = "System/background job"; A = "Analytics event"
# node, channel, audience, name, trigger, copy/purpose
PROP = [
 ("s_link", A, "Foliostead", "hero_link_submitted", "URL submitted on homepage", "Track source domain type (owned site / brokerage / IDX)."),
 ("s_link", S, "System", "Create anonymous draft", "URL submitted", "Draft row keyed to a signed cookie, 7-day expiry (proposed)."),
 ("s_upload", S, "System", "Upload to storage + EXIF read", "Files dropped", "Store originals, read dimensions/EXIF, start quality checks."),
 ("s_upload", A, "Foliostead", "upload_started", "Files dropped", "Count, file types, total MB."),
 ("s_ref", A, "Foliostead", "made_with_click", "Viewer taps 'Made with foliostead.app'", "Referral attribution (brochure id, agent id)."),
 ("s_ref", M, "Viewer", "Make one like this", "Viewer taps badge", "Short sheet: 'Make a brochure like this from your own listing' → 01."),
 ("s_return", T, "Agent", "Welcome back", "Sign-in", "Show unfinished drafts and new leads since last visit."),
 ("s_mcp", S, "System", "MCP quote / create via API key", "Agent tool call", "Exists as a described demo; keys not issued yet. Quote before charge."),
 ("s_guide", A, "Foliostead", "capture_guide_pdf_download", "PDF downloaded", "Measure guide adoption."),
 ("i01_bad", T, "Agent", "Unsupported source", "Zillow/Realtor/Redfin/Homes.com URL", "“That source isn’t supported. Paste your own page or upload.”"),
 ("i01_bad", A, "Foliostead", "import_blocked_source", "Blocked domain", "Domain only, no URL path stored."),
 ("i02", S, "System", "Import job (Firecrawl, 1 owned page)", "Import clicked", "Paid call; map to listing schema; download photos; status via polling."),
 ("i02", A, "Foliostead", "import_started", "Import clicked", "Source type, duration."),
 ("i02_ok", T, "Agent", "Import complete", "Job done", "“We found 16 photos and 10 facts. Check them next.”"),
 ("i02_ok", E, "Agent", "Your import is ready (only if signed in and tab closed)", "Job done, user away", "Resume link. Counts toward Resend cap."),
 ("i02_fail", T, "Agent", "Import failed", "Job error", "“We couldn’t read that page. Try again, upload, or enter it yourself.”"),
 ("i02_fail", S, "System", "Refund import credits", "Job error", "Proposed: no charge on failed import."),
 ("i02_fail", A, "Foliostead", "import_failed", "Job error", "reason: blocked | timeout | no_photos | parse_error"),
 ("i03_miss", T, "Agent", "Missing facts banner", "Required/optional field empty", "Inline warning; blank fields never print."),
 ("i03", M, "Agent", "Confirm facts and photo rights", "Continue clicked", "Checkbox required before any render."),
 ("i03", A, "Foliostead", "facts_confirmed", "Continue", "Fields edited count, missing count."),
 ("i04_q", M, "Agent", "Some photos will print soft", "Resolution/aspect check flags", "Replace / Continue anyway; PDF marked screen quality."),
 ("i04", S, "System", "Photo quality checks", "Photo set changes", "Resolution, aspect, blur, exposure, duplicates."),
 ("i04", A, "Foliostead", "story_arranged", "Leave step", "Chapters count, pages count, photos moved."),
 ("i05", S, "System", "Save brand kit", "Toggle on + continue", "Upsert brand_kit for owner (after sign-up; held in draft before)."),
 ("i06", A, "Foliostead", "presentation_toggles_set", "Leave step", "Which toggles on: wide, theater, light, chapters, drag, motion, pdf."),
 ("i07_3d", S, "System", "3D capture checks + draft", "Upload per space", "Blur, lens, frame count, overlap; Atlas draft (~$0.50) or OSS pass."),
 ("i07_3d", A, "Foliostead", "capture_uploaded", "Upload", "Spaces, frames, check results."),
 ("i07_360", S, "System", "Panorama validation", "Upload", "Check 2:1 equirectangular, size."),
 ("i08", S, "System", "Render preview (flipbook HTML + PDF draft)", "Enter step", "Watermarked/unsaved PDF draft."),
 ("i08", A, "Foliostead", "preview_viewed", "Enter step", "Time on preview, pages turned."),
 ("i08_drop", E, "Agent", "Your brochure is waiting", "Draft idle 24 h and email known", "One reminder only (proposed). Needs consent; counts toward cap."),
 ("a09", A, "Foliostead", "signup_completed", "Account created", "Method (Google/email), source."),
 ("a09", E, "Agent", "Welcome to Foliostead", "Account created", "What to do next, capture guide link, support contact."),
 ("a09", S, "System", "Claim anonymous draft", "Account created", "Attach draft, uploads and brand kit to new owner."),
 ("a09_verify", E, "Agent", "Your 6-digit code", "Email sign-up", "Verification code; expires in 10 min."),
 ("a09_drop", A, "Foliostead", "signup_abandoned", "Gate shown, no account in 30 min", "Funnel metric."),
 ("a10_ok", E, "Agent", "Receipt", "Payment succeeded", "Amount, credits added, balance. Stripe can send instead to save Resend quota."),
 ("a10_ok", T, "Agent", "Credits added", "Webhook", "“1,000 credits added.”"),
 ("a10_ok", S, "System", "Stripe webhook → wallet ledger", "checkout.session.completed", "Idempotent credit grant."),
 ("a10_fail", T, "Agent", "Payment failed", "Decline", "Inline error, draft kept."),
 ("a10_fail", A, "Foliostead", "payment_failed", "Decline", "decline_code."),
 ("p_link", T, "Agent", "Published", "Publish done", "“Your flipbook and PDF are live.”"),
 ("p_link", E, "Agent", "Your brochure is live", "Publish done", "Link, QR, PDF; tips to share."),
 ("p_link", S, "System", "Mint /b/ slug + debit credits", "Publish", "POST /api/flipbook; ledger debit; hosting meter starts."),
 ("p_link", A, "Foliostead", "brochure_published", "Publish", "Pages, toggles, add-ons, credits."),
 ("p_pdf", S, "System", "PDF render job (headless Chrome)", "Publish / re-render", "Save to storage; retry x3."),
 ("p_pdf", T, "Agent", "PDF failed (retrying)", "Render error", "Shown only after retries fail."),
 ("p_email", E, "Client", "Locked brochure email", "Agent sends", "Subject = street address; 'Open the brochure'; presented by agent. Success only after share saved + provider accepts."),
 ("p_email", S, "System", "Save share row then send", "Send clicked", "share table; Resend ~90/day cap check before sending."),
 ("p_share", A, "Foliostead", "share_copied", "Copy link / QR / embed / social", "Channel."),
 ("l_view", T, "Agent", "Someone opened your brochure", "First open per link per 24 h", "In-app always; email optional."),
 ("l_view", E, "Agent", "Open alert (optional, 1 credit)", "First open per link per 24 h", "Off by default to protect Resend cap; batched into digest."),
 ("l_view", A, "Viewer", "book_open / page_view / time_on_page", "Viewer reads", "Feeds analytics, chapter drop-off."),
 ("l_lead", E, "Agent", "New lead on [address]", "Form submitted", "Lead details, reply button. Instant."),
 ("l_lead", T, "Agent", "New lead", "Form submitted", "Badge + toast in dashboard."),
 ("l_lead", E, "Lead", "Auto-reply from the agent", "Form submitted", "“Thanks, [agent] will reply.” Brochure link. 1 credit."),
 ("l_lead", S, "System", "Save lead + rate limit + spam check", "Form submitted", "lead table; honeypot; Upstash limit (proposed)."),
 ("l_lead", A, "Viewer", "lead_submit", "Form submitted", "Page where submitted."),
 ("l_show", E, "Agent", "Showing requested", "Showing form", "Requested time, contact, add-to-calendar."),
 ("l_show", P, "Agent", "Text: showing request (optional)", "Showing form", "Only if Michael wants SMS; needs provider."),
 ("l_follow", E, "Lead", "Follow-up day 1/3/7/14", "Schedule", "Existing feature; 1 credit each; stop on reply/unsubscribe."),
 ("l_follow", S, "System", "Follow-up scheduler", "Daily cron", "Respect ~90/day cap; queue overflow to next day."),
 ("l_3d_draft", T, "Agent", "Draft ready. Run refined?", "Draft done", "Shows cost (~$5 per space) before paying."),
 ("l_3d_ready", E, "Agent", "Your 3D walk is ready", "Refined scene live", "Link to /b/...#explore."),
 ("l_3d_ready", T, "Agent", "3D scene live", "Refined scene live", "Toast + notification."),
 ("l_3d_ready", S, "System", "Convert SPZ → LoD + render fallback MP4", "Refined done", "Spark LoD; MP4 for weak devices."),
 ("l_3d_reshoot", E, "Agent", "[Space] needs a re-shoot", "Checks fail", "Plain fix + capture guide section."),
 ("l_3d_fail", E, "Agent", "3D job failed", "Worker error", "Retry or refund (proposed)."),
 ("l_3d_fail", S, "System", "Retry / refund", "Worker error", "Up to 2 retries then refund."),
 ("l_digest", E, "Agent", "Weekly digest", "Monday 8:00 local (proposed)", "Views, leads, top pages per live brochure. Batches open alerts."),
 ("l_edit", S, "System", "Re-render flipbook + PDF", "Publish changes", "First 3 re-renders in 30 days free (existing pricing)."),
 ("l_edit", T, "Agent", "Changes are live", "Re-render done", "Toast."),
 ("l_views_cap", T, "Agent", "View allowance reached", "300 views/month passed", "Existing pricing: extra views 6 credits per 100. Free-plan rule is an open question."),
 ("l_sold", M, "Agent", "Mark as sold?", "Status change", "Options: add SOLD ribbon, keep live, or unpublish to stop hosting."),
 ("l_sold", S, "System", "Archive + stop hosting meter", "Archive", "Link shows 'This home has sold' page (proposed)."),
 ("b_free", T, "Agent", "200 free credits added", "1st of month", "Toast + ledger row."),
 ("b_low", E, "Agent", "Low balance", "Balance < 100 credits", "Once per drop below threshold."),
 ("b_low", T, "Agent", "Low balance", "Balance < 100", "Banner in dashboard."),
 ("b_zero", E, "Agent", "Your brochures will pause", "Balance 0", "Grace 7 days (proposed) before hosting pauses."),
 ("b_refill", E, "Agent", "Auto-refill receipt / failed", "Stripe charge", "Failed → update card link."),
 ("b_plan", S, "System", "Stripe subscription webhooks", "invoice.paid / payment_failed", "Only if paid plans are added (open question)."),
 ("t_invite", E, "Teammate", "You’re invited to [workspace]", "Invite sent", "Accept link, expires 7 days."),
 ("t_invite", T, "Agent", "[Name] joined", "Invite accepted", "Toast."),
 ("t_reset", E, "Agent", "Reset your password / new sign-in", "Request", "Security email."),
 ("t_delete", S, "System", "Delete data job", "Request confirmed", "Remove photos, leads, brochures; keep invoices as required."),
 ("t_delete", E, "Agent", "Your data was deleted", "Job done", "Confirmation."),
]
label = {n[0]: n[2] for n in N}
rows = []
for i, (nid, ch, aud, name, trig, copy) in enumerate(PROP):
    rows.append(dict(id=f"E{i+1:03d}", node=nid, step=label[nid], trigger=trig, channel=ch, audience=aud, name=name, copy=copy, status="proposed"))
k = len(rows)
for n in N:
    if n[4] in ("root", "group") and n[0] not in ("pub", "l_3d", "bill", "team"): continue
    have = {r["channel"] for r in rows if r["node"] == n[0]}
    for ch in USER_FACING:
        if ch not in have:
            k += 1
            rows.append(dict(id=f"E{k:03d}", node=n[0], step=n[2], trigger="", channel=ch, audience="", name="", copy="[Michael: fill in or mark 'none']", status="blank"))
nodes = [dict(id=a, parent=b, label=c, screen=d, kind=e) for a, b, c, d, e in N]
(ROOT / "events.json").write_text(json.dumps(dict(channels=CH, nodes=nodes, events=rows), indent=1, ensure_ascii=False))
with open(ROOT / "events.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["id", "step", "trigger", "channel", "audience", "name", "copy", "status", "node"])
    w.writeheader(); [w.writerow(r) for r in rows]
(ROOT / "mindmap.html").write_text((ROOT / "scripts/mindmap.template.html").read_text())
(ROOT / "assets/mindmap.js").write_text((ROOT / "scripts/mindmap.app.js").read_text())
(ROOT / "assets/mindmap-data.js").write_text("window.FS_EVENTS=" + json.dumps(dict(channels=CH, nodes=nodes, events=rows), ensure_ascii=False) + ";")
p = sum(r["status"] == "proposed" for r in rows); b = len(rows) - p
print("nodes", len(nodes), "events", len(rows), "proposed", p, "blank", b)
