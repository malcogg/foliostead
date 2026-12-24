import type { Metadata } from "next";
import { MarketingFooter } from "@/components/marketing/chrome";
import { PricingView } from "@/components/marketing/pricing-view";
import { QuoteSection } from "@/components/marketing/quote-section";

export const metadata: Metadata = {
  title: "Pricing · Foliostead",
  description: "Pay as you go. Zero monthly subscriptions. Founding 100 lifetime access, packs from $25, and prepaid credits from $10.",
};

export default function PricingPage() {
  return (
    <>
      <PricingView />
      <QuoteSection />
      <MarketingFooter current="/pricing" />
    </>
  );
}
