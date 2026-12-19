import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { BillingView } from "@/components/app/billing-view";
import { formatCredits, readCreditAccount, type CreditAccount } from "@/lib/credits";
import { getSql } from "@/lib/db";

/** Real balance. auth() stays in this component so the page can wrap it in Suspense. */
export async function LiveBilling() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const empty: CreditAccount = { ...formatCredits(0), entries: [], sessionIds: [] };
  const sql = getSql();
  if (!sql) return <BillingView live={empty} />;
  let account: CreditAccount | null = null;
  try {
    account = await readCreditAccount(sql, userId);
  } catch {
    account = null;
  }
  return <BillingView live={account ?? empty} />;
}
