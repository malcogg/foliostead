import type { Metadata } from "next";
import { Suspense } from "react";
import { BillingView } from "@/components/app/billing-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { LiveBilling } from "@/components/app/live-billing";
import { paymentsConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Billing · Foliostead",
};

export default function BillingPage() {
  return (
    <>
      <PageHeader title="Billing and credits" />
      <main className={mainClass}>
        <MobileTitle title="Billing and credits" />
        {paymentsConfigured() ? (
          <Suspense fallback={<p className="text-[13px] text-muted">Loading credits</p>}>
            <LiveBilling />
          </Suspense>
        ) : (
          <BillingView />
        )}
      </main>
    </>
  );
}
