"use client";

import { Calendar, Download, Phone, Send, UserPlus } from "lucide-react";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { SideScroll } from "@/components/app/side-scroll";
import { IconButton } from "@/components/ui/icon-button";
import { InfoPopover } from "@/components/ui/info-popover";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { sampleBrochure } from "@/lib/demo/fixtures";
import {
  followUpSteps,
  leadOnTab,
  leadTabs,
  listingReply,
  sampleLeads,
  type LeadTab,
  type SampleLead,
} from "@/lib/demo/leads";
import { useQueryTab } from "@/lib/demo/query-tab";
import type { TenantLead } from "@/lib/tenant";

const tabLabels: Record<LeadTab, string> = {
  all: "All",
  new: "New",
  showings: "Showings",
  "follow-ups": "Follow-ups",
};

const kept = "Moved in this sample. Nothing is stored.";
const unsent = "Sample only. Nothing was sent.";

function statusTone(status: string): "accent" | "ok" | "neutral" {
  if (status === "New") return "accent";
  if (status === "Showing set") return "ok";
  return "neutral";
}

export function LeadsView({ ownedLeads }: { ownedLeads?: TenantLead[] }) {
  if (ownedLeads) return <OwnedLeads leads={ownedLeads} />;
  return <SampleLeads />;
}

function OwnedLeads({ leads }: { leads: TenantLead[] }) {
  const [tab, replace] = useQueryTab(leadTabs, "all");
  const visible = leads.filter((lead) => {
    if (tab === "all") return true;
    if (tab === "new") return lead.status === "saved" || lead.status === "sent";
    if (tab === "showings") return lead.kind === "showing";
    return false;
  });

  return (
    <div data-app-ready="true" data-app-tab={tab}>
      <div role="tablist" aria-label="Lead tabs" className="flex flex-wrap gap-1.5">
        {leadTabs.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => replace("/app/leads", id)}
            className={cn(
              "inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              tab === id && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]",
            )}
          >
            {tabLabels[id]}
          </button>
        ))}
      </div>
      {leads.length === 0 ? (
        <div className="mt-4 rounded-card border border-line bg-card px-10 py-10 text-center max-[760px]:px-5">
          <h2 className="font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">
            No leads yet
          </h2>
          <p className="mt-3 text-[15px] text-muted">Leads from your brochures will show up here.</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-4 rounded-card border border-line bg-card px-5 py-6 text-center text-muted">Nothing in this tab</div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-card border border-line bg-card">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr>
                {["Lead", "Brochure", "When", "Status"].map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="border-b border-line px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((lead) => (
                <tr key={lead.id}>
                  <td className="border-b border-line px-3 py-3">
                    <b className="text-[13px]">{lead.name}</b>
                    <div className="text-[12px] text-muted">{lead.email}</div>
                  </td>
                  <td className="border-b border-line px-3 py-3 text-[13px]">{lead.address}</td>
                  <td className="border-b border-line px-3 py-3 text-[13px] text-muted">{lead.when}</td>
                  <td className="border-b border-line px-3 py-3 text-[13px]">{lead.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SampleLeads() {
  const toast = useToast();
  const [tab, replace] = useQueryTab(leadTabs, "all");
  const [leads, setLeads] = useState(sampleLeads);
  const [selectedId, setSelectedId] = useState(sampleLeads[0].id);
  const [archived, setArchived] = useState<string[]>([]);

  const visible = leads.filter((lead) => !archived.includes(lead.id) && leadOnTab(lead, tab));
  const active = leads.find((lead) => lead.id === selectedId && !archived.includes(lead.id)) ?? visible[0];
  const open = leads.filter((lead) => !archived.includes(lead.id));
  const stats = [
    { value: String(open.length), label: "Leads in this sample" },
    { value: String(open.filter((lead) => lead.pane === "new").length), label: "New" },
    { value: String(open.filter((lead) => lead.pane === "showings").length), label: "Showings" },
    { value: "—", label: "First reply" },
  ];

  function selectTab(next: LeadTab) {
    if (next === tab) toast("Already selected");
    else replace("/app/leads", next);
  }

  function selectLead(lead: SampleLead) {
    if (lead.id === active?.id) toast("Already selected");
    else setSelectedId(lead.id);
  }

  function exportCsv() {
    const header = "name,type,note,when,status,listing";
    const lines = open.map((lead) =>
      [lead.name, lead.type, lead.note, lead.when, lead.status, sampleBrochure.address]
        .map((cell) => `"${cell.replaceAll('"', '""')}"`)
        .join(","),
    );
    const file = new File([[header, ...lines].join("\n")], "leads-sample.csv", { type: "text/csv" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "leads-sample.csv";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Sample file. Nothing was sent.");
  }

  function markShowing(lead: SampleLead) {
    if (lead.pane === "showings") {
      toast("Already in this sample's showings. Nothing is stored.");
      return;
    }
    setLeads((rows) =>
      rows.map((row) => (row.id === lead.id ? { ...row, pane: "showings", type: "Showing", status: "Showing set" } : row)),
    );
    toast(kept);
  }

  return (
    <div data-app-ready="true" data-app-tab={tab}>
      <div className="grid gap-4 min-[761px]:grid-cols-4">
        {stats.map((stat) => (
          <section key={stat.label} className="rounded-card border border-line bg-card p-5">
            <div className="font-serif text-[34px] font-[350] leading-none">{stat.value}</div>
            <div className="mt-1.5 text-[12.5px] text-muted">{stat.label}</div>
          </section>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-4 min-[761px]:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0">
          <div className="rounded-card border border-line bg-card px-2 py-1">
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div role="tablist" aria-label="Lead tabs" className="flex flex-wrap gap-1.5">
                {leadTabs.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    onClick={() => selectTab(id)}
                    className={cn(
                      "inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
                      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      tab === id && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]",
                    )}
                  >
                    {tabLabels[id]}
                  </button>
                ))}
              </div>
              <IconButton label="Export CSV" onClick={exportCsv}>
                <Download aria-hidden size={18} strokeWidth={1.8} />
              </IconButton>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="mt-4 rounded-card border border-line bg-card px-5 py-6 text-center text-muted">Nothing in this tab</div>
          ) : (
            <SideScroll cue="Swipe sideways for type, note, and status.">
              <table className="w-full min-w-[560px] border-collapse text-[14px]">
                <thead>
                  <tr>
                    {["Lead", "Type", "Note", "When", "Status"].map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="border-b border-line px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((lead) => (
                    <tr
                      key={lead.id}
                      className={cn("opt", active?.id === lead.id && "bg-paper")}
                      onClick={() => selectLead(lead)}
                    >
                      <td className="border-b border-line px-3 py-3">
                        <button
                          type="button"
                          className="text-left text-[13px] font-semibold"
                          onClick={(event) => {
                            event.stopPropagation();
                            selectLead(lead);
                          }}
                        >
                          {lead.name}
                        </button>
                        <div className="text-[12px] text-muted">{sampleBrochure.coverMark}</div>
                      </td>
                      <td className="whitespace-nowrap border-b border-line px-3 py-3 text-[13px]">{lead.type}</td>
                      <td className="whitespace-nowrap border-b border-line px-3 py-3 text-[13px]">{lead.note}</td>
                      <td className="whitespace-nowrap border-b border-line px-3 py-3 text-[13px] text-muted">{lead.when}</td>
                      <td className="border-b border-line px-3 py-3">
                        <Pill tone={statusTone(lead.status)}>{lead.status}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </SideScroll>
          )}

          {tab === "showings" ? (
            <section className="mt-4 rounded-card border border-line bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-[19px] font-[450]">Upcoming showings</h3>
                <IconButton label="Sync calendar" onClick={() => toast("Sample only. Nothing is connected.")}>
                  <Calendar aria-hidden size={18} strokeWidth={1.8} />
                </IconButton>
              </div>
              <div className="mt-3 flex flex-col gap-3">
                {open
                  .filter((lead) => lead.pane === "showings")
                  .map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between gap-3">
                      <div>
                        <b className="text-[13px]">
                          {lead.note} · {lead.name} · {sampleBrochure.coverMark}
                        </b>
                        <div className="text-[12px] text-muted">{lead.status === "Showing set" ? "Set" : "Requested"}</div>
                      </div>
                      <button
                        type="button"
                        className={appButtonClass("light", "sm")}
                        onClick={() => toast(unsent)}
                      >
                        {lead.status === "Showing set" ? "Reschedule" : "Confirm"}
                      </button>
                    </div>
                  ))}
              </div>
            </section>
          ) : null}

          {tab === "follow-ups" ? (
            <section className="mt-4 rounded-card border border-line bg-card p-5">
              <div className="flex items-center gap-1.5">
                <h3 className="font-serif text-[19px] font-[450]">Follow-up sequence</h3>
                <InfoPopover label="More info">
                  Each step is a sample. Nothing is sent. Live mail is capped at about 90 emails a day.
                </InfoPopover>
              </div>
              <ol className="mt-3 flex flex-col gap-2 text-[13.5px]">
                {followUpSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>

        {active ? (
          <section className="min-w-0 rounded-card border border-line bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-serif text-[19px] font-[450]">{active.name}</h3>
              <Pill tone={statusTone(active.status)}>{active.status}</Pill>
            </div>
            <div className="mt-1 text-[12px] text-muted">
              {active.type} · {sampleBrochure.address} · {sampleBrochure.pages}-page brochure
            </div>
            <div className="mt-3 rounded-control bg-paper px-3 py-2.5 text-[14px]">“{active.question}”</div>
            <div className="mt-3 flex items-center gap-1.5 text-[12px] text-muted">
              Suggested reply
              <InfoPopover label="More info">
                Answers only from the listing: the building sits beside Lake Park Harbor Marina. Furniture is negotiable
                and is not in the price.
              </InfoPopover>
            </div>
            <p className="mt-2 text-[14px] leading-snug">{listingReply}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <button type="button" className={appButtonClass("dark", "sm")} onClick={() => toast(unsent)}>
                <Send aria-hidden size={14} strokeWidth={1.8} /> Reply
              </button>
              <IconButton label="Call" onClick={() => toast("Sample only. Nothing was called.")}>
                <Phone aria-hidden size={18} strokeWidth={1.8} />
              </IconButton>
              <IconButton label="Mark as showing" onClick={() => markShowing(active)}>
                <UserPlus aria-hidden size={18} strokeWidth={1.8} />
              </IconButton>
              <IconButton
                label="Archive"
                onClick={() => {
                  setArchived((ids) => [...ids, active.id]);
                  toast("Sample only. Nothing is stored.");
                }}
              >
                <span aria-hidden className="text-[16px] leading-none">
                  ×
                </span>
              </IconButton>
            </div>
            <ol className="mt-4 flex flex-col gap-1.5 text-[12.5px] text-muted">
              <li>Opened the {sampleBrochure.pages}-page brochure · sample</li>
              <li>Request · nothing was sent</li>
              <li>No auto-reply</li>
              <li>No follow-up is scheduled</li>
            </ol>
          </section>
        ) : (
          <section className="min-w-0 rounded-card border border-line bg-card p-5 text-muted">Nothing in this tab</section>
        )}
      </div>
    </div>
  );
}
