"use client";

import { Download } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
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
import { formatCredits, type CreditAccount } from "@/lib/credits";
import { PACKS, PLANS } from "@/lib/pricing";

export type FirecrawlUsageCard = {
  remainingCredits: number | null;
  planCredits: number | null;
  accountCredits: number | null;
  estimatedUsd: string | null;
  fallback: string | null;
};

function FirecrawlUsage({ usage }: { usage: FirecrawlUsageCard }) {
  return (
    <section className="mt-4 rounded-card border border-line bg-card p-5">
      <h3 className="font-serif text-[19px] font-[450]">Firecrawl usage</h3>
      {usage.fallback ? <p className="mt-2 text-[13px] text-muted">{usage.fallback}</p> : null}
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
        <div>
          <div className="font-serif text-[28px] font-[350] leading-none">
            {usage.remainingCredits == null ? "—" : usage.remainingCredits.toLocaleString("en-US")}
          </div>
          <div className="mt-1.5 text-[12.5px] text-muted">
            Team remaining{usage.planCredits == null ? "" : ` · ${usage.planCredits.toLocaleString("en-US")} plan`}
          </div>
        </div>
        <div>
          <div className="font-serif text-[28px] font-[350] leading-none">
            {usage.accountCredits == null ? "—" : usage.accountCredits.toLocaleString("en-US")}
          </div>
          <div className="mt-1.5 text-[12.5px] text-muted">Credits used by this account</div>
        </div>
        <div>
          <div className="font-serif text-[28px] font-[350] leading-none">{usage.estimatedUsd ?? "—"}</div>
          <div className="mt-1.5 text-[12.5px] text-muted">Estimated cost · $0.002 / credit</div>
        </div>
      </div>
    </section>
  );
}

export function BillingView({ live, firecrawl }: { live?: CreditAccount; firecrawl?: FirecrawlUsageCard }) {
  const toast = useToast();
  const [tab, setTab] = useState<"activity" | "receipts">("activity");
  const [refill, setRefill] = useState(false);
  const [pending, setPending] = useState(false);
  const [packUsd, setPackUsd] = useState<number>(PACKS[0].usd);
  const checkout = useCheckoutFlag();
  const sessionId = useCheckoutSession();
  const selected = PACKS.find((pack) => pack.usd === packUsd) ?? PACKS[0];

  function chooseTab(next: "activity" | "receipts") {
    if (next === tab) toast("Already selected");
    else setTab(next);
  }

  if (live) {
    const paid = sessionId !== null && live.sessionIds.includes(sessionId);
    const notice =
      checkout === "cancel"
        ? "Checkout was canceled. Nothing was charged."
        : checkout === "success" && !paid
          ? "Stripe is confirming this payment. Credits appear here after it is paid."
          : null;
    return (
      <>
        <LiveCredits
          live={live}
          notice={notice}
          tab={tab}
          selected={selected}
          refill={refill}
          pending={pending}
          onTab={chooseTab}
          onRefill={(next) => {
            setRefill(next);
            toast("Auto-refill isn't on. Nothing is charged.");
          }}
          onPack={(usd) => setPackUsd(usd)}
          onCheckout={() => {
            if (pending) return;
            setPending(true);
            void startCheckout(selected.usd, toast).finally(() => setPending(false));
          }}
        />
        {firecrawl ? <FirecrawlUsage usage={firecrawl} /> : null}
      </>
    );
  }

  return (
    <div data-app-ready="true">
      <div className="grid gap-4 min-[761px]:grid-cols-3">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="font-serif text-[34px] font-[350] leading-none">{formatCredits(sampleBalance.credits).label}</div>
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
                  <span className="text-[12px] text-muted">{formatCredits(pack.cr).label}</span>
                </button>
              ))}
            </div>
            <Dialog>
              <DialogTrigger className={cn(appButtonClass("dark"), "mt-3 w-full")}>Add credits</DialogTrigger>
              <DialogContent>
                <DialogTitle className="font-serif text-[19px] font-[450]">Add credits</DialogTitle>
                <DialogDescription className="mt-2 text-[14px] leading-normal text-ink">
                  Sample only. Nothing is charged. ${selected.usd} would add {formatCredits(selected.cr).label}.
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
            Low-balance alert at {formatCredits(100).label}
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
        current && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]",
      )}
    >
      {children}
    </button>
  );
}

function LiveCredits({
  live,
  notice,
  tab,
  selected,
  refill,
  pending,
  onTab,
  onRefill,
  onPack,
  onCheckout,
}: {
  live: CreditAccount;
  notice: string | null;
  tab: "activity" | "receipts";
  selected: (typeof PACKS)[number];
  refill: boolean;
  pending: boolean;
  onTab: (next: "activity" | "receipts") => void;
  onRefill: (next: boolean) => void;
  onPack: (usd: number) => void;
  onCheckout: () => void;
}) {
  return (
    <div data-app-ready="true">
      {notice ? <p className="mb-4 text-[13px] text-ink">{notice}</p> : null}
      <div className="grid gap-4 min-[761px]:grid-cols-3">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="font-serif text-[34px] font-[350] leading-none">{live.label}</div>
          <div className="mt-1.5 text-[12.5px] text-muted">Balance · {live.dollars}</div>
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <div className="font-serif text-[34px] font-[350] leading-none">{PLANS.free.label}</div>
          <div className="mt-1.5 text-[12.5px] text-muted">All features · {PLANS.free.sub}</div>
        </section>
        <section className="flex items-center justify-between gap-3 rounded-card border border-line bg-card p-5">
          <span className="flex items-center gap-1.5 text-[13px]">
            <b>Auto-refill</b>
            <InfoPopover label="More info">{"Auto-refill isn't on. Nothing is charged."}</InfoPopover>
          </span>
          <Switch label="Auto-refill" hideLabel checked={refill} onCheckedChange={onRefill} />
        </section>
      </div>

      <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-4 min-[761px]:grid-cols-[1.5fr_1fr]">
        <section className="min-w-0 rounded-card border border-line bg-card px-2 py-1">
          <div className="flex items-center px-3 py-2.5">
            <div role="tablist" aria-label="Billing history" className="flex gap-1.5">
              <TabButton current={tab === "activity"} onClick={() => onTab("activity")}>
                Activity
              </TabButton>
              <TabButton current={tab === "receipts"} onClick={() => onTab("receipts")}>
                Receipts
              </TabButton>
            </div>
          </div>
          {live.entries.length === 0 ? (
            <p className="px-3 py-3 text-[13px] text-muted">No purchases yet.</p>
          ) : (
            <table className="w-full border-collapse text-[14px]">
              <tbody>
                {live.entries.map((row) => (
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
          )}
          {tab === "receipts" ? (
            <p className="px-3 py-3 text-[13px] text-muted">Stripe emails the receipt.</p>
          ) : null}
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <section className="rounded-card border border-line bg-card p-5">
            <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">Add credits</h3>
            <div className="mt-3 grid grid-cols-3 gap-2 max-[760px]:grid-cols-1">
              {PACKS.map((pack) => (
                <button
                  key={pack.usd}
                  type="button"
                  aria-pressed={pack.usd === selected.usd}
                  onClick={() => onPack(pack.usd)}
                  className={cn(
                    "rounded-card border border-line bg-card px-3 py-3.5 text-center",
                    pack.usd === selected.usd && "outline outline-2 -outline-offset-2 outline-accent",
                  )}
                >
                  <b className="block">${pack.usd}</b>
                  <span className="text-[12px] text-muted">{formatCredits(pack.cr).label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className={cn(appButtonClass("dark"), "mt-3 w-full")}
              disabled={pending}
              onClick={onCheckout}
            >
              {pending ? "Opening checkout" : "Add credits"}
            </button>
          </section>
          <p className="text-[13px] text-muted">Payment is collected by Stripe.</p>
        </div>
      </div>
    </div>
  );
}

function subscribeCheckout(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

function useCheckoutFlag() {
  return useSyncExternalStore(
    subscribeCheckout,
    () => {
      const value = new URLSearchParams(window.location.search).get("checkout");
      if (value === "success" || value === "cancel") return value;
      return null;
    },
    () => null,
  );
}

function useCheckoutSession() {
  return useSyncExternalStore(
    subscribeCheckout,
    () => new URLSearchParams(window.location.search).get("session_id"),
    () => null,
  );
}

async function startCheckout(usd: number, toast: (message: string) => void) {
  try {
    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ usd }),
    });
    const data = (await response.json()) as { url?: unknown };
    if (response.ok && typeof data.url === "string" && data.url.startsWith("https://")) {
      window.location.assign(data.url);
      return;
    }
  } catch {
    // The toast below is the failure. Nothing was charged.
  }
  toast("Checkout didn't start. Nothing was charged.");
}
