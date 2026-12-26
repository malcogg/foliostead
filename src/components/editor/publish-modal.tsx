"use client";

import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatCredits } from "@/lib/credits";
import { PACKS } from "@/lib/pricing";
import { cn } from "@/lib/cn";

export function PublishModal({
  open,
  onOpenChange,
  brochureId,
  balance,
  short,
  pending,
  onPublish,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brochureId: string;
  balance: number;
  short: boolean;
  pending: boolean;
  onPublish: () => void;
}) {
  const [packUsd, setPackUsd] = useState<number>(PACKS[0].usd);
  const [buying, setBuying] = useState(false);
  const selected = PACKS.find((pack) => pack.usd === packUsd) ?? PACKS[0];

  async function checkout() {
    setBuying(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ usd: selected.usd, brochureId }),
      });
      const body = (await response.json()) as { ok?: boolean; url?: string };
      if (!response.ok || !body.url) return;
      window.location.assign(body.url);
    } finally {
      setBuying(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[480px] bg-[#161618] text-white">
        <DialogTitle className="font-serif text-[22px] font-[350]">
          {short ? "Add credits to publish" : "Publish this brochure"}
        </DialogTitle>
        <DialogDescription className="mt-2 text-[13.5px] leading-relaxed text-[#C9C9CE]">
          {short
            ? `Publishing uses ${formatCredits(1000).label}. You have ${formatCredits(balance).label}.`
            : `Publishing uses ${formatCredits(1000).label} and opens the live /b/ book, Client PDF, and Print-Bleed PDF.`}
        </DialogDescription>
        {short ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {PACKS.map((pack) => (
                <button
                  key={pack.usd}
                  type="button"
                  aria-pressed={pack.usd === selected.usd}
                  onClick={() => setPackUsd(pack.usd)}
                  className={cn(
                    "rounded-[12px] border border-white/10 bg-[#1C1C1F] px-3 py-3 text-left",
                    pack.usd === selected.usd && "outline outline-2 -outline-offset-2 outline-[#B08D4C]",
                  )}
                >
                  <b className="block text-[15px]">${pack.usd}</b>
                  <span className="text-[12px] text-[#C9C9CE]">{formatCredits(pack.cr).label}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] text-[#A1A1A8]">Pay as you go · credits never expire</p>
            <button
              type="button"
              className={cn(appButtonClass("accent"), "mt-4 w-full")}
              disabled={buying}
              onClick={() => void checkout()}
            >
              {buying ? "Opening checkout" : `Buy ${formatCredits(selected.cr).label}`}
            </button>
          </>
        ) : (
          <button
            type="button"
            className={cn(appButtonClass("accent"), "mt-5 w-full")}
            disabled={pending}
            onClick={onPublish}
          >
            {pending ? "Publishing" : `Publish · ${formatCredits(1000).label}`}
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
