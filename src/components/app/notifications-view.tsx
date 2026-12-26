"use client";

import { AlertTriangle, Bell, Box, CreditCard, Eye, Settings, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { noticeTabs, sampleNotices, type NoticePane, type NoticeTab } from "@/lib/demo/notifications";
import { useQueryTab } from "@/lib/demo/query-tab";
import type { TenantNotice } from "@/lib/tenant";

const tabLabels: Record<NoticeTab, string> = {
  all: "All",
  leads: "Leads",
  "3d": "3D",
  billing: "Billing",
  views: "Views",
};

function paneIcon(pane: NoticePane) {
  if (pane === "leads") return Users;
  if (pane === "3d") return Box;
  if (pane === "views") return Eye;
  return CreditCard;
}

function paneTone(pane: NoticePane, title: string): "accent" | "ok" | "warn" | "err" | "neutral" {
  if (pane === "leads") return "accent";
  if (title.toLowerCase().includes("re-shoot")) return "warn";
  if (pane === "3d") return "ok";
  if (title.toLowerCase().includes("failed")) return "err";
  return "neutral";
}

export function NotificationsView({ owned, persist = false }: { owned?: TenantNotice[]; persist?: boolean }) {
  if (owned) return <OwnedNotices notices={owned} persist={persist} />;
  return <SampleNotices />;
}

function SampleNotices() {
  const toast = useToast();
  const [tab, replace] = useQueryTab(noticeTabs, "all");
  const [read, setRead] = useState<string[]>([]);
  const visible = sampleNotices.filter((notice) => tab === "all" || notice.pane === tab);

  function selectTab(next: NoticeTab) {
    if (next === tab) toast("Already selected");
    else replace("/app/notifications", next);
  }

  function markRead() {
    setRead(sampleNotices.map((notice) => notice.id));
    toast("Marked read. Sample only. Nothing is stored.");
  }

  return (
    <div data-app-ready="true" data-app-tab={tab}>
      <section className="max-w-[820px] rounded-card border border-line bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Notification tabs" className="flex flex-wrap gap-1.5">
            {noticeTabs.map((id) => (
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
          <div className="flex items-center gap-1">
            <button type="button" className={appButtonClass("light", "sm")} onClick={markRead}>
              Mark read
            </button>
            <Link
              href="/app/settings?tab=notifications"
              aria-label="Preferences"
              title="Preferences"
              className="inline-grid size-[34px] shrink-0 place-items-center rounded-control text-ink-soft hover:bg-paper-2 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Settings aria-hidden size={18} strokeWidth={1.8} />
            </Link>
          </div>
        </div>
        {visible.length === 0 ? (
          <div className="mt-4 px-2 py-6 text-center text-muted">Nothing in this tab</div>
        ) : (
          <ul className="mt-3">
            {visible.map((notice) => {
              const Icon = paneIcon(notice.pane);
              const unread = !read.includes(notice.id);
              return (
                <li key={notice.id} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
                  <Pill tone={paneTone(notice.pane, notice.title)} className="w-[34px] justify-center px-0">
                    <Icon aria-hidden size={15} strokeWidth={1.8} />
                  </Pill>
                  <b className="min-w-0 flex-1 text-[13px]">{notice.title}</b>
                  <span className="text-[12px] text-muted">{notice.when}</span>
                  {unread ? <span className="size-1.5 rounded-full bg-accent" aria-label="Unread" /> : <span className="size-1.5" />}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function OwnedNotices({ notices, persist }: { notices: TenantNotice[]; persist: boolean }) {
  const toast = useToast();
  const [tab, replace] = useQueryTab(noticeTabs, "all");
  const [rows, setRows] = useState(notices);
  const visible = rows.filter((notice) => tab === "all" || notice.pane === tab);

  function selectTab(next: NoticeTab) {
    if (next === tab) toast("Already selected");
    else replace("/app/notifications", next);
  }

  async function markRead() {
    const keys = rows.filter((notice) => !notice.read).map((notice) => notice.key);
    if (keys.length === 0) {
      toast("Already read");
      return;
    }
    if (!persist) {
      setRows((current) => current.map((notice) => ({ ...notice, read: true })));
      toast("Marked read");
      return;
    }
    try {
      const response = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ keys }),
      });
      if (!response.ok) {
        toast("Could not save.");
        return;
      }
      setRows((current) => current.map((notice) => ({ ...notice, read: true })));
      toast("Marked read");
    } catch {
      toast("Could not save.");
    }
  }

  return (
    <div data-app-ready="true" data-app-tab={tab}>
      <section className="max-w-[820px] rounded-card border border-line bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Notification tabs" className="flex flex-wrap gap-1.5">
            {noticeTabs.map((id) => (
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
          <div className="flex items-center gap-1">
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => void markRead()}>
              Mark read
            </button>
            <Link
              href="/app/settings?tab=notifications"
              aria-label="Preferences"
              title="Preferences"
              className="inline-grid size-[34px] shrink-0 place-items-center rounded-control text-ink-soft hover:bg-paper-2 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Settings aria-hidden size={18} strokeWidth={1.8} />
            </Link>
          </div>
        </div>
        {rows.length === 0 ? (
          <div className="mt-6 px-2 py-6 text-center">
            <Bell aria-hidden size={18} strokeWidth={1.8} className="mx-auto text-muted" />
            <h2 className="mt-3 font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">
              No notifications yet
            </h2>
            <p className="mt-3 text-[15px] text-muted">Leads, credits, and finished jobs will show up here.</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-4 px-2 py-6 text-center text-muted">Nothing in this tab</div>
        ) : (
          <ul className="mt-3">
            {visible.map((notice) => {
              const Icon = notice.pane === "3d" && notice.title.toLowerCase().includes("re-shoot") ? AlertTriangle : paneIcon(notice.pane);
              return (
                <li key={notice.key} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
                  <Pill tone={paneTone(notice.pane, notice.title)} className="w-[34px] justify-center px-0">
                    <Icon aria-hidden size={15} strokeWidth={1.8} />
                  </Pill>
                  <b className="min-w-0 flex-1 text-[13px]">{notice.title}</b>
                  <span className="text-[12px] text-muted">{notice.when}</span>
                  {!notice.read ? <span className="size-1.5 rounded-full bg-accent" aria-label="Unread" /> : <span className="size-1.5" />}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
