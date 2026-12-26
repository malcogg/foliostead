import type { Metadata } from "next";
import { HomePage } from "@/components/marketing/home-page";
import { Providers } from "@/components/ui/providers";
import { JsonLd } from "@/lib/json-ld";
import "./home.css";

export const metadata: Metadata = {
  title: "Foliostead — Brochures, leads and follow-up for every listing",
  description:
    "Turn any listing into a magazine-quality brochure, an interactive flipbook with 360° view, and the leads that follow. Pay per brochure from $25, down to $10.",
  icons: { icon: "/assets/favicon.svg" },
  alternates: { canonical: "https://www.foliostead.app/" },
  openGraph: {
    type: "website",
    siteName: "Foliostead",
    title: "Foliostead — Turn a listing into a brochure you can send",
    description: "One workspace for the brochure, the share link, the PDF, and the follow-up.",
    url: "https://www.foliostead.app/",
    images: [
      {
        url: "https://www.foliostead.app/assets/og.jpg?v=3",
        width: 1200,
        height: 630,
        alt: "The Foliostead dashboard with a published brochure, a share link, a PDF, and a flipbook.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Foliostead — Turn a listing into a brochure you can send",
    description: "One workspace for the brochure, the share link, the PDF, and the follow-up.",
    images: ["https://www.foliostead.app/assets/og.jpg?v=3"],
  },
};

export default function Page() {
  return (
    <Providers>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Foliostead",
          url: "https://www.foliostead.app/",
          description:
            "Turn any listing into a magazine-quality brochure, an interactive flipbook with 360° view, and the leads that follow.",
        }}
      />
      <HomePage />
    </Providers>
  );
}
