import localFont from "next/font/local";

/** The same faces the mockup screenshots use, so the pages can match those shots. */
export const marketingSans = localFont({
  src: "../../fonts/DMSans.ttf",
  weight: "100 900",
  display: "block",
  adjustFontFallback: false,
  variable: "--font-dm",
});

export const marketingSerif = localFont({
  src: [
    { path: "../../fonts/Fraunces.ttf", weight: "100 900", style: "normal" },
    { path: "../../fonts/Fraunces-Italic.ttf", weight: "100 900", style: "italic" },
  ],
  display: "block",
  adjustFontFallback: false,
  variable: "--font-serif",
});

export const marketingType = `${marketingSans.variable} ${marketingSerif.variable} ${marketingSans.className}`;
