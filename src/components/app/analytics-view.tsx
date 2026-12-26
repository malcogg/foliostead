"use client";

import { BookOpen, Check, Download, Eye, Share2 } from "lucide-react";
import { useMemo, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { InfoPopover } from "@/components/ui/info-popover";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import {
  analyticsBookLabels,
  analyticsBooks,
  analyticsRanges,
  sampleAnalytics,
  type AnalyticsBook,
  type AnalyticsRange,
  type SampleAnalytics,
} from "@/lib/demo/analytics";
import { summarizeAnalytics, type AnalyticsSummary, type TenantBrochure, type TenantViewEvent } from "@/lib/tenant";

const chipClass =
  "inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function Bars({ rows, labelWidth }: { rows: { name: string; pct: number }[]; labelWidth: string }) {
  return (
    <div className="mt-2">
      {rows.map((row) => (
        <div key={row.name} className="flex items-center gap-2.5 py-1 text-[12.5px]">
          <span className="shrink-0" style={{ width: labelWidth }}>
            {row.name}
          </span>
          <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-paper-2">
            <i className="block h-full rounded-full bg-ink" style={{ width: `${row.pct}%` }} />
          </div>
          <b className="w-10 text-right">{row.pct}%</b>
        </div>
      ))}
    </div>
  );
}

function DayBars({ days, peak }: { days: number[]; peak: number }) {
  const max = Math.max(...days, 1);
  return (
    <div className="mt-4 flex h-[130px] items-end gap-1.5">
      {days.map((height, index) => (
        <div
          key={index}
          title={`Day ${index + 1}`}
          className={cn("min-w-0 flex-1 rounded-t", index === peak ? "bg-accent" : "bg-ink/75")}
          style={{ height: `${Math.max(8, Math.round((height / max) * 120))}px` }}
        />
      ))}
    </div>
  );
}

function SampleBoard({ data }: { data: SampleAnalytics }) {
  const stats = [
    { value: data.views, label: "Views", icon: Eye },
    { value: data.avgTime, label: "Avg. time", icon: BookOpen },
    { value: data.readToEnd, label: "Read to end", icon: Check },
    { value: data.sharesPdfs, label: "Shares + PDFs", icon: Share2 },
  ];
  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-4 min-[761px]:grid-cols-4">
        {stats.map((stat) => (
          <section key={stat.label} className="rounded-card border border-line bg-card p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="whitespace-nowrap font-serif text-[28px] font-[350] leading-none min-[761px]:text-[34px]">{stat.value}</div>
              <stat.icon aria-hidden size={18} strokeWidth={1.8} className="text-muted" />
            </div>
            <div className="mt-1.5 text-[12.5px] text-muted">{stat.label}</div>
          </section>
        ))}
      </div>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-2">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-serif text-[19px] font-[450]">Views per day</h3>
            <InfoPopover label="More info">Peak: the day the link was emailed.</InfoPopover>
          </div>
          <DayBars days={data.days} peak={data.peakDay} />
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Chapter drop-off</h3>
          <Bars rows={data.chapters} labelWidth="90px" />
        </section>
      </div>
      <section className="mt-4 rounded-card border border-line bg-card p-5">
        <h3 className="font-serif text-[19px] font-[450]">Most time on</h3>
        <div className="mt-3 grid grid-cols-2 gap-4 min-[761px]:grid-cols-4">
          {data.spots.map((spot) => (
            <div key={spot.name} className="flex flex-col gap-1">
              <div className="aspect-[4/3] overflow-hidden rounded-control bg-paper-2">
                <img src={spot.photo} alt={spot.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span>{spot.name}</span>
                <b>{spot.time}</b>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Sources</h3>
          <Bars rows={data.sources} labelWidth="110px" />
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Devices</h3>
          <Bars rows={data.devices} labelWidth="110px" />
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Features</h3>
          <Bars rows={data.features} labelWidth="110px" />
        </section>
      </div>
    </>
  );
}

function LiveBoard({ data }: { data: AnalyticsSummary }) {
  const stats = [
    { value: data.views.toLocaleString("en-US"), label: "Views", icon: Eye },
    { value: data.avgTime, label: "Avg. time", icon: BookOpen },
    { value: data.readToEnd, label: "Read to end", icon: Check },
    { value: data.sharesPdfs.toLocaleString("en-US"), label: "Shares + PDFs", icon: Share2 },
  ];
  const max = Math.max(...data.days.map((day) => day.views), 1);
  const peak = data.days.reduce((best, day, index, rows) => (day.views > (rows[best]?.views ?? 0) ? index : best), 0);
  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-4 min-[761px]:grid-cols-4">
        {stats.map((stat) => (
          <section key={stat.label} className="rounded-card border border-line bg-card p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="whitespace-nowrap font-serif text-[28px] font-[350] leading-none min-[761px]:text-[34px]">{stat.value}</div>
              <stat.icon aria-hidden size={18} strokeWidth={1.8} className="text-muted" />
            </div>
            <div className="mt-1.5 text-[12.5px] text-muted">{stat.label}</div>
          </section>
        ))}
      </div>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-2">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-serif text-[19px] font-[450]">Views per day</h3>
            <InfoPopover label="More info">Each bar is a day with at least one view.</InfoPopover>
          </div>
          {data.days.length === 0 ? (
            <p className="mt-4 text-[13px] text-muted">No views yet</p>
          ) : (
            <DayBars days={data.days.map((day) => Math.round((day.views / max) * 120))} peak={peak} />
          )}
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Chapter drop-off</h3>
          <Bars rows={data.chapters} labelWidth="90px" />
        </section>
      </div>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Sources</h3>
          {data.sources.length === 0 ? <p className="mt-3 text-[13px] text-muted">No sources yet</p> : <Bars rows={data.sources} labelWidth="110px" />}
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Devices</h3>
          {data.devices.length === 0 ? <p className="mt-3 text-[13px] text-muted">No devices yet</p> : <Bars rows={data.devices} labelWidth="110px" />}
        </section>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Features</h3>
          {data.features.length === 0 ? <p className="mt-3 text-[13px] text-muted">No features yet</p> : <Bars rows={data.features} labelWidth="110px" />}
        </section>
      </div>
    </>
  );
}

export function AnalyticsView({
  books,
  live,
  events,
}: {
  books?: TenantBrochure[];
  live?: AnalyticsSummary;
  events?: TenantViewEvent[];
}) {
  if (live) return <OwnedAnalytics books={books ?? []} events={events ?? []} />;
  return <SampleAnalyticsView />;
}

function SampleAnalyticsView() {
  const toast = useToast();
  const [book, setBook] = useState<AnalyticsBook>("b1");
  const [range, setRange] = useState<AnalyticsRange>("7");
  const data = useMemo(() => sampleAnalytics(book, range), [book, range]);

  function chooseBook(next: AnalyticsBook) {
    if (next === book) toast("Already selected");
    else setBook(next);
  }

  function chooseRange(next: AnalyticsRange) {
    if (next === range) toast("Already selected");
    else setRange(next);
  }

  function exportCsv() {
    const header = "metric,value";
    const lines = [
      ["views", data.views],
      ["avg_time", data.avgTime],
      ["read_to_end", data.readToEnd],
      ["shares_pdfs", data.sharesPdfs],
    ].map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","));
    const file = new File([[header, ...lines].join("\n")], "analytics-sample.csv", { type: "text/csv" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "analytics-sample.csv";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Sample file. Nothing was sent.");
  }

  return (
    <div data-app-ready="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Brochure" className="flex flex-wrap gap-1.5">
          {analyticsBooks.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={book === id}
              onClick={() => chooseBook(id)}
              className={cn(chipClass, book === id && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]")}
            >
              {analyticsBookLabels[id]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Range" className="flex flex-wrap gap-1.5">
            {analyticsRanges.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={range === id}
                onClick={() => chooseRange(id)}
                className={cn(chipClass, range === id && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]")}
              >
                {id} d
              </button>
            ))}
          </div>
          <IconButton label="Export" onClick={exportCsv}>
            <Download aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
        </div>
      </div>
      <SampleBoard data={data} />
    </div>
  );
}

function OwnedAnalytics({ books, events }: { books: TenantBrochure[]; events: TenantViewEvent[] }) {
  const toast = useToast();
  const [book, setBook] = useState("all");
  const live = summarizeAnalytics(events, book === "all" ? undefined : book);
  const chips = [{ id: "all", label: "All" }, ...books.map((row) => ({ id: row.id, label: row.address || "Brochure" }))];

  function chooseBook(next: string) {
    if (next === book) toast("Already selected");
    else setBook(next);
  }

  function exportCsv() {
    const header = "metric,value";
    const lines = [
      ["views", String(live.views)],
      ["avg_time", live.avgTime],
      ["read_to_end", live.readToEnd],
      ["shares_pdfs", String(live.sharesPdfs)],
    ].map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","));
    const file = new File([[header, ...lines].join("\n")], "analytics.csv", { type: "text/csv" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "analytics.csv";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Exported");
  }

  if (live.views === 0) {
    return (
      <div data-app-ready="true" className="rounded-card border border-line bg-card px-10 py-10 text-center max-[760px]:px-5">
        <h2 className="font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">No views yet</h2>
        <p className="mt-3 text-[15px] text-muted">Views of your brochures will show up here.</p>
      </div>
    );
  }

  return (
    <div data-app-ready="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Brochure" className="flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={book === chip.id}
              onClick={() => chooseBook(chip.id)}
              className={cn(chipClass, book === chip.id && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]")}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <IconButton label="Export" onClick={exportCsv}>
          <Download aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
      </div>
      <LiveBoard data={live} />
    </div>
  );
}
