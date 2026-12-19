"use client";

import { ChevronRight, Link2, Palette, Plus, Share2 } from "lucide-react";
import Link from "next/link";
import { appButtonClass } from "@/components/app/chrome";
import { SampleBookButton } from "@/components/intake/sample-book-button";

const steps = [
  { id: "import", label: "1. Import a listing", icon: Link2 },
  { id: "share", label: "3. Share, get leads", icon: Share2 },
] as const;

export function BrochuresEmpty({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div data-app-ready="true">
      <div className="rounded-card border border-line bg-card px-10 py-10 text-center max-[760px]:px-5">
        <h2 className="mt-3 font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">
          {signedIn ? "Create your first brochure" : "Make your first brochure"}
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/new" className={appButtonClass("accent", "lg")}>
            <Plus aria-hidden size={16} strokeWidth={1.8} />
            {signedIn ? "Create your first brochure" : "New brochure"}
          </Link>
          {signedIn ? null : (
            <SampleBookButton className={appButtonClass("light", "lg")}>Try the sample</SampleBookButton>
          )}
        </div>
      </div>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
        <Link
          href="/new"
          className="flex items-center gap-3 rounded-card border border-line bg-card p-5 text-ink no-underline"
        >
          <Link2 aria-hidden className="text-accent" size={22} strokeWidth={1.8} />
          <b className="flex-1">{steps[0].label}</b>
          <ChevronRight aria-hidden size={16} strokeWidth={1.8} />
        </Link>
        <a
          href="/app/brand"
          className="flex items-center gap-3 rounded-card border border-line bg-card p-5 text-ink no-underline"
        >
          <Palette aria-hidden className="text-accent" size={22} strokeWidth={1.8} />
          <b className="flex-1">2. Set your brand kit</b>
          <ChevronRight aria-hidden size={16} strokeWidth={1.8} />
        </a>
        <div className="flex items-center gap-3 rounded-card border border-line bg-card p-5 text-ink">
          <Share2 aria-hidden className="text-accent" size={22} strokeWidth={1.8} />
          <b className="flex-1">{steps[1].label}</b>
          <ChevronRight aria-hidden size={16} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}
