import type { Metadata } from "next";
import { BillingView } from "@/components/app/billing-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";

export const metadata: Metadata = {
  title: "Billing · Foliostead",
};

export default function BillingPage() {
  return (
    <>
      <PageHeader title="Billing and credits" />
      <main className={mainClass}>
        <MobileTitle title="Billing and credits" />
        <BillingView />
      </main>
    </>
  );
}
