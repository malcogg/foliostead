import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { BillingView, type FirecrawlUsageCard } from "@/components/app/billing-view";
import { formatCredits, readCreditAccount, type CreditAccount } from "@/lib/credits";
import { getSql } from "@/lib/db";
import { FIRECRAWL_PAYG_USD, firecrawlConfigured, readFirecrawlCredits } from "@/lib/firecrawl";
import { sumFirecrawlCredits } from "@/lib/firecrawl-usage";

async function readUsage(userId: string): Promise<FirecrawlUsageCard> {
  const sql = getSql();
  let accountCredits: number | null = null;
  if (sql) {
    try {
      accountCredits = await sumFirecrawlCredits(sql, userId);
    } catch {
      accountCredits = null;
    }
  }
  if (!firecrawlConfigured()) {
    return {
      remainingCredits: null,
      planCredits: null,
      accountCredits,
      estimatedUsd: accountCredits == null ? null : `$${(accountCredits * FIRECRAWL_PAYG_USD).toFixed(3)}`,
      fallback: "Firecrawl is not connected. Team credits are unavailable.",
    };
  }
  const team = await readFirecrawlCredits();
  if (!team) {
    return {
      remainingCredits: null,
      planCredits: null,
      accountCredits,
      estimatedUsd: accountCredits == null ? null : `$${(accountCredits * FIRECRAWL_PAYG_USD).toFixed(3)}`,
      fallback: "Firecrawl team credits could not be loaded. Account usage is still shown when the log is available.",
    };
  }
  return {
    remainingCredits: team.remainingCredits,
    planCredits: team.planCredits,
    accountCredits,
    estimatedUsd: accountCredits == null ? null : `$${(accountCredits * FIRECRAWL_PAYG_USD).toFixed(3)}`,
    fallback: accountCredits == null ? "The Firecrawl usage log is not connected." : null,
  };
}

/** Real balance. auth() stays in this component so the page can wrap it in Suspense. */
export async function LiveBilling() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const empty: CreditAccount = { ...formatCredits(0), entries: [], sessionIds: [] };
  const firecrawl = await readUsage(userId);
  const sql = getSql();
  if (!sql) return <BillingView live={empty} firecrawl={firecrawl} />;
  let account: CreditAccount | null = null;
  try {
    account = await readCreditAccount(sql, userId);
  } catch {
    account = null;
  }
  return <BillingView live={account ?? empty} firecrawl={firecrawl} />;
}
