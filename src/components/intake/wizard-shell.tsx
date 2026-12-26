"use client";

import { Check, Image as ImageIcon, Link2, Sparkles } from "lucide-react";
import Link from "next/link";
import { appButtonClass } from "@/components/app/chrome";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { IntakeHint } from "./hint";

export type IntakeStep = "source" | "details" | "style";

const steps: { id: IntakeStep; label: string; icon: typeof Link2; n: number }[] = [
  { id: "source", label: "Start", icon: Link2, n: 1 },
  { id: "details", label: "Details & Photos", icon: ImageIcon, n: 2 },
  { id: "style", label: "Format & Style", icon: Sparkles, n: 3 },
];

function hrefFor(step: IntakeStep, draftId: string | null) {
  if (step === "source") return "/app/new";
  if (!draftId) return null;
  if (step === "details" || step === "style") return `/new/${draftId}/${step}`;
  return null;
}

export function WizardShell({
  step,
  draftId,
  persist,
  onSave,
  children,
}: {
  step: IntakeStep;
  draftId: string | null;
  persist: boolean;
  onSave?: () => void;
  children: React.ReactNode;
}) {
  const toast = useToast();
  const current = steps.find((item) => item.id === step) ?? steps[0];
  const progress = `${Math.round((current.n / 3) * 100)}%`;

  return (
    <div className="min-h-dvh bg-[var(--bg-app)] font-dm text-[15px] leading-normal text-ink min-[769px]:bg-paper" data-intake-ready="true" data-app-ready="true">
      <div className="flex h-[52px] items-center gap-2.5 bg-[var(--bg-surface)] px-3 text-[var(--text-primary)] min-[769px]:hidden">
        <Link href="/app/brochures" className="grid size-9 place-items-center rounded-full" aria-label="Home">
          <span className="block h-[3px] w-2.5 bg-accent" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="text-[12px] text-white/60">
            {current.n}/3 · {current.label}
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <i className="block h-full bg-white" style={{ width: progress }} />
          </div>
        </div>
        <ThemeToggle className="size-8" />
        <button type="button" className="h-8 rounded-full bg-[#F4F4F5] px-3 text-[13px] font-semibold text-[#0A0A0C]" onClick={onSave}>
          Save
        </button>
      </div>
      <div className="grid min-h-dvh min-[769px]:grid-cols-[248px_1fr] max-[768px]:rounded-t-[20px] max-[768px]:bg-paper">
        <aside
          data-ready="true"
          className="sticky top-0 hidden h-dvh flex-col gap-1 border-r border-line bg-white px-[18px] py-[22px] min-[769px]:flex"
        >
          <Link href="/" className="mb-[18px] ml-1.5 flex items-center gap-2 text-[16px] font-bold no-underline">
            <span className="relative inline-block h-[22px] w-5 rounded-[5px] bg-ink">
              <span className="absolute left-[5px] right-[5px] top-[5px] h-[3px] bg-accent shadow-[0_5px_0_#fff,0_10px_0_#fff]" />
            </span>
            Foliostead
          </Link>
          <div className="mb-2 ml-1.5">
            <ThemeToggle />
          </div>
          {steps.map((item) => {
            const href = hrefFor(item.id, draftId);
            const done = item.n < current.n;
            const currentStep = item.id === step;
            const Icon = item.icon;
            const className = cn(
              "flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13.5px] font-medium text-[#55595f] no-underline",
              currentStep && "bg-paper font-bold text-ink",
            );
            const mark = (
              <b
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] text-[#55595f]",
                  done && "bg-ink text-white",
                  currentStep && "bg-accent text-white",
                )}
              >
                {done ? <Check aria-hidden size={13} strokeWidth={1.8} /> : <Icon aria-hidden size={14} strokeWidth={1.8} />}
              </b>
            );
            if (!href) {
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cn(className, "w-full border-0 bg-transparent text-left")}
                  onClick={onSave}
                >
                  {mark}
                  {item.label}
                </button>
              );
            }
            return (
              <Link
                key={item.id}
                href={href}
                className={className}
                aria-current={currentStep ? "step" : undefined}
                onClick={(event) => {
                  if (!currentStep) return;
                  event.preventDefault();
                  toast("You're on this step");
                }}
              >
                {mark}
                {item.label}
              </Link>
            );
          })}
          <div className="mt-auto flex items-center gap-2 rounded-[12px] bg-paper p-3 text-[12.5px]">
            <span className="size-2 rounded-full bg-ok" />
            <span>{persist ? "Draft saved" : "Kept on this device"}</span>
            <IntakeHint label="Draft storage">
              {persist
                ? "This draft is stored on your account."
                : "Sign in to keep this draft on your account. This visit stays on this device."}
            </IntakeHint>
          </div>
        </aside>
        <main className="mx-auto w-full max-w-[1180px] px-4 py-6 min-[769px]:px-10 min-[769px]:py-9 min-[769px]:pb-24">
          {children}
        </main>
      </div>
    </div>
  );
}

export function WizardFoot({
  backHref,
  note,
  children,
}: {
  backHref: string;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-[18px] min-[761px]:fixed min-[761px]:bottom-0 min-[761px]:left-[248px] min-[761px]:right-0 min-[761px]:z-20 min-[761px]:mt-0 min-[761px]:border-t min-[761px]:bg-white/95 min-[761px]:px-10 min-[761px]:py-3">
      <Link href={backHref} className={appButtonClass("light")}>
        Back
      </Link>
      {note ? <span className="hidden text-[13px] text-muted min-[761px]:inline">{note}</span> : <span />}
      {children ?? <span />}
    </div>
  );
}

export function StepHeading({ n, title, extra }: { n: number; title: string; extra?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-accent">Step {n}</div>
        <h2 className="mt-2 font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">
          {title}
        </h2>
      </div>
      {extra}
    </div>
  );
}
