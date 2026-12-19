"use client";

import { AlertTriangle, Box, Check, ChevronRight, CreditCard, Globe, RefreshCw, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { SideScroll } from "@/components/app/side-scroll";
import { InfoPopover } from "@/components/ui/info-popover";
import { Pill } from "@/components/ui/pill";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { formatCredits } from "@/lib/credits";
import { jobPipeline, sampleJobStats, sampleJobs, type JobStatus, type SampleJob } from "@/lib/demo/jobs";
import type { TenantJob } from "@/lib/tenant";

function statusTone(status: JobStatus): "accent" | "ok" | "warn" | "neutral" {
  if (status === "ready" || status === "live") return "ok";
  if (status === "running") return "accent";
  if (status === "reshoot") return "warn";
  return "neutral";
}

function statusLabel(job: TenantJob) {
  if (job.status === "ready") return "Ready";
  if (job.status === "live") return "Live in book";
  if (job.status === "running") return "Running";
  if (job.status === "reshoot") return "Re-shoot";
  return "Waiting";
}

const pipelineIcons = {
  Upload,
  Checks: Check,
  Draft: Sparkles,
  Refined: Box,
  "Explore live": Globe,
} as const;

export function JobsView({ ownedJobs }: { ownedJobs?: TenantJob[] }) {
  if (ownedJobs) return <OwnedJobs jobs={ownedJobs} />;
  return <SampleJobs />;
}

function Pipeline() {
  return (
    <section className="mt-4 rounded-card border border-line bg-card p-5">
      <div className="flex items-center gap-1.5">
        <h3 className="font-serif text-[19px] font-[450]">Pipeline</h3>
        <InfoPopover label="More info">
          Checks: blur, exposure, lens, frames, overlap. Draft {formatCredits(50).dollars}. Refined{" "}
          {formatCredits(500).dollars}. Then the look-around goes live in the book.
        </InfoPopover>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {jobPipeline.map((step, index) => {
          const Icon = pipelineIcons[step];
          return (
            <span key={step} className="flex items-center gap-2">
              <span className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-paper-2 px-3.5 text-[12.5px] font-semibold text-ink-soft">
                <Icon aria-hidden size={15} strokeWidth={1.8} />
                {step}
              </span>
              {index < jobPipeline.length - 1 ? <ChevronRight aria-hidden size={14} className="text-muted" /> : null}
            </span>
          );
        })}
      </div>
    </section>
  );
}

function SampleJobs() {
  const toast = useToast();
  const [detail, setDetail] = useState<SampleJob | null>(null);
  const stats = [
    { value: sampleJobStats.running, label: "Running", icon: RefreshCw },
    { value: sampleJobStats.ready, label: "Ready", icon: Check },
    { value: sampleJobStats.reshoot, label: "Re-shoot", icon: AlertTriangle },
    { value: sampleJobStats.cost, label: "Est. cost", icon: CreditCard },
  ];

  return (
    <div data-app-ready="true">
      <div className="mb-4 flex justify-end">
        <Link href="/capture-guide" className={appButtonClass("light", "sm")}>
          Capture guide
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 min-[761px]:grid-cols-4">
        {stats.map((stat) => (
          <section key={stat.label} className="rounded-card border border-line bg-card p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="font-serif text-[34px] font-[350] leading-none">{stat.value}</div>
              <stat.icon aria-hidden size={18} strokeWidth={1.8} className="text-muted" />
            </div>
            <div className="mt-1.5 text-[12.5px] text-muted">{stat.label}</div>
          </section>
        ))}
      </div>
      <SideScroll cue="Swipe sideways for step, status, and notes.">
        <table className="w-full min-w-[560px] border-collapse text-[14px]">
          <thead>
            <tr>
              {["Space", "Step", "Status", "Notes", ""].map((header) => (
                <th
                  key={header || "action"}
                  scope="col"
                  className="border-b border-line px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sampleJobs.map((job) => (
              <tr key={job.id}>
                <td className="border-b border-line px-3 py-3">
                  <b className="text-[13px]">{job.space}</b>
                </td>
                <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{job.step}</td>
                <td className="border-b border-line px-3 py-3">
                  <Pill tone={statusTone(job.status)}>{job.statusLabel}</Pill>
                </td>
                <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{job.notes}</td>
                <td className="border-b border-line px-3 py-3 text-right">
                  {job.action === "open" ? (
                    <Link href="/app/brochures" className={appButtonClass("light", "sm")}>
                      Open
                    </Link>
                  ) : job.action === "details" ? (
                    <button type="button" className={appButtonClass("light", "sm")} onClick={() => setDetail(job)}>
                      Details
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={appButtonClass("light", "sm")}
                      onClick={() => toast("Sample only. Nothing was uploaded.")}
                    >
                      <Upload aria-hidden size={14} strokeWidth={1.8} /> Upload
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SideScroll>
      <Pipeline />
      <Sheet open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <SheetContent>
          <SheetTitle className="font-serif text-[19px] font-[450]">{detail?.space ?? "Job"}</SheetTitle>
          <SheetDescription className="mt-2 text-[14px] leading-normal text-ink">
            Sample only. {detail?.step}. {detail?.statusLabel}. Nothing is running.
          </SheetDescription>
          <SheetClose className={`${appButtonClass("light", "sm")} mt-4`}>Close</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function OwnedJobs({ jobs }: { jobs: TenantJob[] }) {
  const toast = useToast();
  const [detail, setDetail] = useState<TenantJob | null>(null);
  const running = jobs.filter((job) => job.status === "running").length;
  const ready = jobs.filter((job) => job.status === "ready" || job.status === "live").length;
  const reshoot = jobs.filter((job) => job.status === "reshoot").length;
  const cost = jobs.reduce((sum, job) => sum + job.costCredits, 0);
  const stats = [
    { value: String(running), label: "Running", icon: RefreshCw },
    { value: String(ready), label: "Ready", icon: Check },
    { value: String(reshoot), label: "Re-shoot", icon: AlertTriangle },
    { value: formatCredits(cost).dollars, label: "Est. cost", icon: CreditCard },
  ];

  return (
    <div data-app-ready="true">
      <div className="mb-4 flex justify-end">
        <Link href="/capture-guide" className={appButtonClass("light", "sm")}>
          Capture guide
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 min-[761px]:grid-cols-4">
        {stats.map((stat) => (
          <section key={stat.label} className="rounded-card border border-line bg-card p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="font-serif text-[34px] font-[350] leading-none">{stat.value}</div>
              <stat.icon aria-hidden size={18} strokeWidth={1.8} className="text-muted" />
            </div>
            <div className="mt-1.5 text-[12.5px] text-muted">{stat.label}</div>
          </section>
        ))}
      </div>
      {jobs.length === 0 ? (
        <div className="mt-4 rounded-card border border-line bg-card px-10 py-10 text-center max-[760px]:px-5">
          <h2 className="font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">
            No 3D jobs yet
          </h2>
          <p className="mt-3 text-[15px] text-muted">3D look-arounds you start will show up here.</p>
        </div>
      ) : (
        <SideScroll cue="Swipe sideways for step, status, and notes.">
          <table className="w-full min-w-[560px] border-collapse text-[14px]">
            <thead>
              <tr>
                {["Space", "Step", "Status", "Notes", ""].map((header) => (
                  <th
                    key={header || "action"}
                    scope="col"
                    className="border-b border-line px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="border-b border-line px-3 py-3">
                    <b className="text-[13px]">{job.space}</b>
                  </td>
                  <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{job.step || "—"}</td>
                  <td className="border-b border-line px-3 py-3">
                    <Pill tone={statusTone(job.status)}>{statusLabel(job)}</Pill>
                  </td>
                  <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{job.notes || "—"}</td>
                  <td className="border-b border-line px-3 py-3 text-right">
                    <button type="button" className={appButtonClass("light", "sm")} onClick={() => setDetail(job)}>
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SideScroll>
      )}
      <Pipeline />
      <Sheet open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <SheetContent>
          <SheetTitle className="font-serif text-[19px] font-[450]">{detail?.space ?? "Job"}</SheetTitle>
          <SheetDescription className="mt-2 text-[14px] leading-normal text-ink">
            {detail ? `${detail.step || "Waiting"} · ${statusLabel(detail)} · ${formatCredits(detail.costCredits).label}` : ""}
          </SheetDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            <SheetClose className={appButtonClass("light", "sm")}>Close</SheetClose>
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast("Nothing was uploaded.")}>
              Upload
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
