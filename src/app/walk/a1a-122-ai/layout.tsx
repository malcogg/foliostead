import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import "@/components/viewer/walk/walk.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-walk",
  display: "swap",
});

export default function WalkLayout({ children }: { children: ReactNode }) {
  return <div className={inter.variable}>{children}</div>;
}
