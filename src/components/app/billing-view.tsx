"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { InfoPopover } from "@/components/ui/info-popover";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { sampleActivity, sampleBalance, sampleReceipts } from "@/lib/demo/fixtures";
import { PACKS, PLANS } from "@/lib/pricing";

export function BillingView() {
  const toast = useToast();
  const [tab, setTab] = useState<"activity" | "receipts">("activity");
  const [refill, setRefill] = useState(false);
  const [packUsd, setPackUsd] = useState<number>(PACKS[0].usd);
  const selected = PACKS.find((pack) => pack.usd === packUsd) ?? PACKS[0];

  function chooseTab(next: "activity" | "receipts") {
    if (next === tab) toast("Already selected");
    else setTab(next);
  }

  return (
    <div data-app-ready="true">
      <div className="grid gap-4 min-[761px]:grid-cols-3">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="font-serif text-[34px] font-[350] leading-none">{sampleBalance.label}</div>
          <div className="mt-1.5 text-[12.5px] text-muted">Balance · {sampleBalance.dollars}</div>
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <div className="font-serif text-[34px] font-[350] leading-none">{PLANS.free.label}</div>
          <div className="mt-1.5 text-[12.5px] text-muted">All features · {PLANS.free.sub}</div>
        </section>
        <section className="flex items-center justify-between gap-3 rounded-card border border-line bg-card p-5">
          <span className="flex items-center gap-1.5 text-[13px]">
            <b>Auto-refill</b>
            <InfoPopover label="More info">
              Add $10 when under 100 credits. Sample only. Nothing is charged.
            </InfoPopover>
          </span>
          <Switch
            label="Auto-refill"
            hideLabel
            checked={refill}
            onCheckedChange={(next) => {
              setRefill(next);
              toast("Sample only. Nothing is charged.");
            }}
          />
        </section>
      </div>

      <div className="mt-4 grid items-start gap-4 min-[761px]:grid-cols-[1.5fr_1fr]">
        <section className="rounded-card border border-line bg-card px-2 py-1">
          <div className="flex items-center px-3 py-2.5">
            <div role="tablist" aria-label="Billing history" className="flex gap-1.5">
              <TabButton current={tab === "activity"} onClick={() => chooseTab("activity")}>
                Activity
              </TabButton>
              <TabButton current={tab === "receipts"} onClick={() => chooseTab("receipts")}>
                Receipts
              </TabButton>
            </div>
          </div>
          {tab === "activity" ? (
            <table className="w-full border-collapse text-[14px]">
              <tbody>
                {sampleActivity.map((row) => (
                  <tr key={row.id}>
                    <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{row.when}</td>
                    <td className="border-b border-line px-3 py-3 text-[13px]">{row.what}</td>
                    <td className="border-b border-line px-3 py-3 text-right text-[13px]">
                      <b>{row.amount}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-[14px]">
              <tbody>
                {sampleReceipts.map((row) => (
                  <tr key={row.id}>
                    <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{row.when}</td>
                    <td className="border-b border-line px-3 py-3 text-[13px]">{row.what}</td>
                    <td className="border-b border-line px-3 py-3 text-right">
                      <IconButton
                        label="Download receipt"
                        onClick={() => toast("Sample row. Nothing was charged.")}
                      >
                        <Download aria-hidden size={18} strokeWidth={1.8} />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-card border border-line bg-card p-5">
            <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">Add credits</h3>
            <div className="mt-3 grid grid-cols-3 gap-2 max-[760px]:grid-cols-1">
              {PACKS.map((pack) => (
                <button
                  key={pack.usd}
                  type="button"
                  aria-pressed={pack.usd === selected.usd}
                  onClick={() => {
                    setPackUsd(pack.usd);
                    toast("Sample pack. Nothing is charged.");
                  }}
                  className={cn(
                    "rounded-card border border-line bg-card px-3 py-3.5 text-center",
                    pack.usd === selected.usd && "outline outline-2 -outline-offset-2 outline-accent",
                  )}
                >
                  <b className="block">${pack.usd}</b>
                  <span className="text-[12px] text-muted">{pack.cr.toLocaleString("en-US")}</span>
                </button>
              ))}
            </div>
            <Dialog>
              <DialogTrigger className={cn(appButtonClass("dark"), "mt-3 w-full")}>Add credits</DialogTrigger>
              <DialogContent>
                <DialogTitle className="font-serif text-[19px] font-[450]">Add credits</DialogTitle>
                <DialogDescription className="mt-2 text-[14px] leading-normal text-ink">
                  Sample only. Nothing is charged. ${selected.usd} would add {selected.cr.toLocaleString("en-US")}{" "}
                  credits.
                </DialogDescription>
                <DialogClose className={cn(appButtonClass("light", "sm"), "mt-4")}>Close</DialogClose>
              </DialogContent>
            </Dialog>
          </section>
          <section className="flex items-center justify-between gap-3 rounded-card border border-line bg-card p-5">
            <span className="text-[13px]">Sample · Visa •••• 4242</span>
            <button
              type="button"
              className={appButtonClass("light", "sm")}
              onClick={() => toast("Sample card. Nothing is on file.")}
            >
              Update
            </button>
          </section>
          <div className="flex items-center gap-1.5 text-[12px] text-muted">
            Low-balance alert at 100 cr
            <InfoPopover label="Low-balance alert">
              Proposed: a note at 100 credits. Nothing is sent from this page.
            </InfoPopover>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  current,
  onClick,
  children,
}: {
  current: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={current}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        current && "bg-ink text-white",
      )}
    >
      {children}
    </button>
  );
}
