"use client";

import { ChevronRight, Link2, Palette, Share2 } from "lucide-react";
import { appButtonClass } from "@/components/app/chrome";
import { NotBuiltButton } from "@/components/app/not-built";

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
          <NotBuiltButton className={appButtonClass("accent", "lg")}>
            {signedIn ? "Create your first brochure" : "New brochure"}
          </NotBuiltButton>
          {signedIn ? null : (
            <NotBuiltButton className={appButtonClass("light", "lg")}>Try the sample</NotBuiltButton>
          )}
        </div>
      </div>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
        <Step label={steps[0].label} icon={steps[0].icon} />
        <a
          href="/app/brand"
          className="flex items-center gap-3 rounded-card border border-line bg-card p-5 text-ink no-underline"
        >
          <Palette aria-hidden className="text-accent" size={22} strokeWidth={1.8} />
          <b className="flex-1">2. Set your brand kit</b>
          <ChevronRight aria-hidden size={16} strokeWidth={1.8} />
        </a>
        <Step label={steps[1].label} icon={steps[1].icon} />
      </div>
    </div>
  );
}

function Step({ label, icon: Icon }: { label: string; icon: typeof Link2 }) {
  return (
    <NotBuiltButton className="flex w-full items-center gap-3 rounded-card border border-line bg-card p-5 text-left text-ink">
      <Icon aria-hidden className="text-accent" size={22} strokeWidth={1.8} />
      <b className="flex-1">{label}</b>
      <ChevronRight aria-hidden size={16} strokeWidth={1.8} />
    </NotBuiltButton>
  );
}
