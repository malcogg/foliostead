import type { Metadata } from "next";
import { MarketingFooter } from "@/components/marketing/chrome";
import { CaptureView } from "@/components/marketing/capture-view";

export const metadata: Metadata = {
  title: "Capture guide · Foliostead",
  description: "How to shoot stills, a 360° panorama, and a walk so the brochure, the PDF, and the walk-through come from real photos.",
};

export default function CaptureGuidePage() {
  return (
    <>
      <CaptureView />
      <MarketingFooter current="/capture-guide" />
    </>
  );
}
