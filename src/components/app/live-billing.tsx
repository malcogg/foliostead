import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { BillingView } from "@/components/app/billing-view";
import { readCreditAccount, type CreditAccount } from "@/lib/credits";
import { getSql } from "@/lib/db";

/** Real balance. auth() stays in this component so the page can wrap it in Suspense. */
export async function LiveBilling() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  if (!sql) return <BillingView />;
  let account: CreditAccount | null = null;
  try {
    account = await readCreditAccount(sql, userId);
  } catch {
    account = null;
  }
  if (!account) {
    return <p className="text-[13px] text-ink">{"Credits aren't available yet. Nothing was charged."}</p>;
  }
  return <BillingView live={account} />;
}
