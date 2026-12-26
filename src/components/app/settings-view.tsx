"use client";

import { KeyRound, UserPlus } from "lucide-react";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { SideScroll } from "@/components/app/side-scroll";
import { InfoPopover } from "@/components/ui/info-popover";
import { Pill } from "@/components/ui/pill";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { sampleAgent } from "@/lib/demo/fixtures";
import { notifyPrefs, settingsTabs, type SettingsTab } from "@/lib/demo/leads";
import { useQueryTab } from "@/lib/demo/query-tab";

const tabLabels: Record<SettingsTab, string> = {
  workspace: "Workspace",
  team: "Team",
  notifications: "Notifications",
  api: "API / MCP",
};

const fieldClass =
  "h-[42px] w-full rounded-[10px] border border-line-strong bg-white px-3 text-[14px] font-medium outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const visit = "Applies for this visit only. Nothing is stored.";
const mcp = "https://foliostead.app/mcp does not answer. No key is issued.";

export type SettingsProfile = {
  company: string;
  name: string;
  email: string;
  phone: string;
  sample: boolean;
  persist?: boolean;
  industry?: string;
  timezone?: string;
  customDomain?: string;
  notify?: { id: string; email: boolean; inApp: boolean }[];
};

const sampleProfile: SettingsProfile = {
  company: sampleAgent.company,
  name: sampleAgent.name,
  email: sampleAgent.email,
  phone: sampleAgent.phone,
  sample: true,
};

export function SettingsView({ profile = sampleProfile }: { profile?: SettingsProfile }) {
  const toast = useToast();
  const persist = Boolean(profile.persist) && !profile.sample;
  const [tab, replace] = useQueryTab(settingsTabs, "workspace");
  const [company, setCompany] = useState(profile.company);
  const [industry, setIndustry] = useState(profile.industry ?? (profile.sample ? "Real estate" : ""));
  const [timezone, setTimezone] = useState(profile.timezone ?? "America/New_York");
  const [customDomain, setCustomDomain] = useState(profile.customDomain ?? "");
  const [prefs, setPrefs] = useState(() =>
    notifyPrefs.map((row) => {
      const saved = profile.notify?.find((item) => item.id === row.id);
      return { ...row, email: saved?.email ?? row.email, inApp: saved?.inApp ?? row.inApp };
    }),
  );
  const [pending, setPending] = useState(false);

  function selectTab(next: SettingsTab) {
    if (next === tab) toast("Already selected");
    else replace("/app/settings", next);
  }

  async function putSettings(nextPrefs = prefs) {
    const response = await fetch("/api/account/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        companyName: company,
        industry,
        timezone,
        customDomain,
        notify: Object.fromEntries(nextPrefs.map((row) => [row.id, { email: row.email, inApp: row.inApp }])),
      }),
    });
    const body = (await response.json()) as { ok?: boolean };
    return response.ok && body.ok === true;
  }

  async function saveWorkspace() {
    if (!persist) {
      toast(visit);
      return;
    }
    if (pending) return;
    setPending(true);
    try {
      toast((await putSettings()) ? "Saved" : "Could not save.");
    } catch {
      toast("Could not save.");
    } finally {
      setPending(false);
    }
  }

  async function toggle(id: string, channel: "email" | "inApp", next: boolean) {
    const nextPrefs = prefs.map((row) => (row.id === id ? { ...row, [channel]: next } : row));
    setPrefs(nextPrefs);
    if (!persist) {
      toast(visit);
      return;
    }
    try {
      toast((await putSettings(nextPrefs)) ? "Saved" : "Could not save.");
    } catch {
      toast("Could not save.");
    }
  }

  return (
    <div data-app-ready="true" data-app-tab={tab}>
      <div role="tablist" aria-label="Settings tabs" className="flex flex-wrap gap-1.5">
        {settingsTabs.map((id) => (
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

      {tab === "workspace" ? (
        <section className="mt-4 rounded-card border border-line bg-card p-5">
          <div className="grid gap-4 min-[761px]:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              Workspace
              <input
                className={fieldClass}
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                placeholder="Company name"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              Industry
              <input
                className={fieldClass}
                value={industry}
                onChange={(event) => setIndustry(event.target.value)}
                placeholder="Industry"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              Time zone
              <input className={fieldClass} value={timezone} onChange={(event) => setTimezone(event.target.value)} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              <span className="flex items-center gap-1.5">
                Custom domain
                <InfoPopover label="More info">A custom domain is a proposed extra. Nothing is connected.</InfoPopover>
              </span>
              <input
                className={fieldClass}
                value={customDomain}
                onChange={(event) => setCustomDomain(event.target.value)}
                placeholder="brochures.yourdomain.com"
              />
            </label>
          </div>
          <button type="button" className={cn(appButtonClass("dark", "sm"), "mt-4")} onClick={() => void saveWorkspace()}>
            Save
          </button>
        </section>
      ) : null}

      {tab === "team" ? (
        <section className="mt-4 rounded-card border border-line bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <h3 className="font-serif text-[19px] font-[450]">Team</h3>
              <InfoPopover label="More info">Roles: owner, admin, agent. Sample only. Nothing is stored.</InfoPopover>
            </div>
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast("Sample invite. Nothing was sent.")}>
              <UserPlus aria-hidden size={14} strokeWidth={1.8} /> Invite
            </button>
          </div>
          <SideScroll cue="Swipe sideways for role and email.">
            <table className="w-full min-w-[520px] border-collapse text-[14px]">
              <tbody>
                <tr>
                  <td className="border-b border-line px-3 py-3">
                    <b className="text-[13px]">{profile.name || "You"}</b>
                    {profile.phone ? <div className="text-[12px] text-muted">{profile.phone}</div> : null}
                  </td>
                  <td className="border-b border-line px-3 py-3">
                    <Pill>Owner</Pill>
                  </td>
                  <td className="whitespace-nowrap border-b border-line px-3 py-3 text-[13px]">{profile.email}</td>
                </tr>
                {profile.sample ? (
                  <tr>
                    <td className="border-b border-line px-3 py-3">
                      <b className="text-[13px]">Sample · invited agent</b>
                    </td>
                    <td className="border-b border-line px-3 py-3">
                      <Pill>Agent · pending</Pill>
                    </td>
                    <td className="whitespace-nowrap border-b border-line px-3 py-3 text-[13px] text-muted">Sample · not sent</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </SideScroll>
        </section>
      ) : null}

      {tab === "notifications" ? (
        <section className="mt-4 min-w-0 rounded-card border border-line bg-card p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-serif text-[19px] font-[450]">Notify me</h3>
            <InfoPopover label="More info">
              Email is capped at about 90 a day. Nothing is sent from this page.
            </InfoPopover>
          </div>
          <SideScroll cue="Swipe sideways for email and in-app.">
            <table className="w-full min-w-[480px] border-collapse text-[14px]">
              <thead>
                <tr>
                  {["Event", "Email", "In-app"].map((header) => (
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
                {prefs.map((row) => (
                  <tr key={row.id}>
                    <td className="border-b border-line px-3 py-3 text-[13px]">{row.label}</td>
                    <td className="border-b border-line px-3 py-3">
                      <Switch
                        label={`Email ${row.label}`}
                        hideLabel
                        checked={row.email}
                        onCheckedChange={(next) => void toggle(row.id, "email", next)}
                      />
                    </td>
                    <td className="border-b border-line px-3 py-3">
                      <Switch
                        label={`In-app ${row.label}`}
                        hideLabel
                        checked={row.inApp}
                        onCheckedChange={(next) => void toggle(row.id, "inApp", next)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SideScroll>
        </section>
      ) : null}

      {tab === "api" ? (
        <section className="mt-4 rounded-card border border-line bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <h3 className="font-serif text-[19px] font-[450]">API keys / MCP</h3>
              <InfoPopover label="More info">{mcp}</InfoPopover>
            </div>
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast(mcp)}>
              <KeyRound aria-hidden size={14} strokeWidth={1.8} /> Create key
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-control bg-paper px-3 py-2.5 text-[13px] leading-snug">
            curl -X POST https://foliostead.app/api/flipbook -H &quot;Authorization: Bearer fs_live_…&quot;
          </pre>
          <p className="mt-3 text-[13.5px] leading-snug">{mcp} The sample above is not a key.</p>
        </section>
      ) : null}
    </div>
  );
}
