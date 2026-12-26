import { clerkClient } from "@clerk/nextjs/server";
import { publishOwnedBrochure, type PublishResult } from "./brochure-publish";
import { isDraftId, readOwnedDraft } from "./brochure-draft";
import { grantCredits } from "./credits";
import type { Sql } from "./db";
import { grantDecision, type PaidSession } from "./payments";
import { emailHasUnlimitedCredits } from "./unlimited-credits";

export type CompleteFail = { ok: false; status: number; error: string };
export type CompleteOk = {
  ok: true;
  granted: "inserted" | "duplicate";
  published: PublishResult | null;
};
export type CompleteResult = CompleteOk | CompleteFail;

async function ownerEmail(userId: string) {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    return user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
  } catch {
    return null;
  }
}

/** Grant a paid Checkout session only when it belongs to this Clerk user. */
export async function completeOwnedCheckout(
  sql: Sql,
  session: PaidSession,
  userId: string,
): Promise<CompleteResult> {
  const decision = grantDecision(session);
  if (!decision.ok) return { ok: false, status: 400, error: decision.reason };
  if (decision.clerkUserId !== userId) return { ok: false, status: 403, error: "forbidden" };
  const brochureId = session.metadata?.brochureId?.trim() ?? "";
  if (brochureId) {
    if (!isDraftId(brochureId)) return { ok: false, status: 404, error: "not_found" };
    const owned = await readOwnedDraft(sql, brochureId, userId);
    if (!owned) return { ok: false, status: 404, error: "not_found" };
  }
  const granted = await grantCredits(sql, decision);
  if (!brochureId) return { ok: true, granted, published: null };
  const email = await ownerEmail(userId);
  const published = await publishOwnedBrochure(sql, brochureId, userId, {
    unlimited: emailHasUnlimitedCredits(email),
  });
  return { ok: true, granted, published };
}
