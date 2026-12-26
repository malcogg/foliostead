import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Fraunces, Geist, Geist_Mono, IBM_Plex_Mono, Instrument_Serif, Inter, Playfair_Display, Syne } from "next/font/google";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { clerkConfigured } from "@/lib/payments";
import { ThemeBoot } from "@/lib/theme-boot";
import "./globals.css";
import "./studio-theme.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Mockup faces. Open question 9 (one site face) is still open, so Geist stays the default.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "block",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "block",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "block",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  display: "block",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "block",
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "block",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "block",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "block",
});

export const metadata: Metadata = {
  title: "Foliostead",
  description:
    "Print-ready brochures and flipbooks for real estate agents and home builders. Pay as you go from $10.",
  icons: { icon: "/assets/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = `${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${dmSans.variable} ${inter.variable} ${instrument.variable} ${playfair.variable} ${syne.variable} ${cormorant.variable} ${plexMono.variable} js h-full antialiased`;
  const body = <ThemeProvider>{children}</ThemeProvider>;
  return (
    <html lang="en" className={fonts} data-theme="light" suppressHydrationWarning>
      <head>
        <ThemeBoot />
      </head>
      <body className="min-h-full flex flex-col">
        {clerkConfigured() ? (
          <ClerkProvider
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
            signInFallbackRedirectUrl="/app"
            signUpFallbackRedirectUrl="/app"
            afterSignOutUrl="/"
          >
            {body}
          </ClerkProvider>
        ) : (
          body
        )}
      </body>
    </html>
  );
}
