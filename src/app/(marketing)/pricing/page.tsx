import type { Metadata } from "next";
import { MarketingFooter } from "@/components/marketing/chrome";
import { PricingView } from "@/components/marketing/pricing-view";
import { QuoteSection } from "@/components/marketing/quote-section";

export const metadata: Metadata = {
  title: "Pricing · Foliostead",
  description: "1 credit = 1 cent. Free is 200 credits a month, with every feature and any length.",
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
