"use client";

import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import {
  activeLifeColors,
  foliosteadColors,
  sampleAgent,
  sampleBrochure,
  type BrandColors,
} from "@/lib/demo/fixtures";

const swatches = [
  { id: "paper", label: "Paper" },
  { id: "ink", label: "Ink" },
  { id: "accent", label: "Accent" },
  { id: "muted", label: "Muted" },
] as const;

const visit = "Applies for this visit only. Nothing is stored.";

export type BrandProfile = {
  company: string;
  name: string;
  email: string;
  phone: string;
  sample: boolean;
};

const sampleProfile: BrandProfile = {
  company: sampleAgent.company,
  name: sampleAgent.name,
  email: sampleAgent.email,
  phone: sampleAgent.phone,
  sample: true,
};

export function BrandSaveButton() {
  const toast = useToast();
  return (
    <button type="button" className={appButtonClass("dark", "sm")} onClick={() => toast(visit)}>
      Save
    </button>
  );
}

export function BrandKitEditor({ profile = sampleProfile }: { profile?: BrandProfile }) {
  const toast = useToast();
  const [colors, setColors] = useState<BrandColors>(profile.sample ? activeLifeColors : foliosteadColors);
  const [selected, setSelected] = useState<(typeof swatches)[number]["id"]>("paper");
  const [lock, setLock] = useState(true);
  const [ownContact, setOwnContact] = useState(true);

  function pick(id: (typeof swatches)[number]["id"]) {
    setSelected(id);
    toast(visit);
  }

  return (
    <div data-app-ready="true" className="grid items-start gap-4 min-[761px]:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-4">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">
              {profile.sample ? "Active Life" : profile.company || "Your brand"}
            </h3>
            <span className="inline-flex h-6 items-center rounded-full bg-ink px-[9px] text-[12px] font-semibold text-white">
              Default
            </span>
          </div>
          <div className="mt-3 grid gap-3 min-[761px]:grid-cols-2">
            <Field label="Company" defaultValue={profile.company} />
            <Field label="Agent" defaultValue={profile.name} />
            <Field label="Phone" defaultValue={profile.phone} />
            <Field label="Email" defaultValue={profile.email} />
          </div>
          {profile.sample ? (
            <div className="mt-4 flex flex-wrap items-center gap-3.5">
              <img
                src={sampleAgent.photo}
                alt=""
                className="size-[52px] rounded-full object-cover object-[center_18%]"
              />
              <div className="rounded-[10px] bg-navy px-3 py-2">
                <img src={sampleAgent.logo} alt="Active Life Properties" className="h-8 w-auto" />
              </div>
              <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast("Nothing was stored.")}>
                Upload
              </button>
            </div>
          ) : (
            <div className="mt-4">
              <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast("Nothing was stored.")}>
                Upload
              </button>
            </div>
          )}
        </section>

        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">Colors + type</h3>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {swatches.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                aria-pressed={selected === swatch.id}
                onClick={() => pick(swatch.id)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-[10px] p-1",
                  selected === swatch.id && "outline outline-2 -outline-offset-2 outline-accent",
                )}
              >
                <span
                  className="block size-11 rounded-[10px] border border-line-strong"
                  style={{ background: colors[swatch.id] }}
                />
                <span className="text-[12px] text-muted">{swatch.label}</span>
              </button>
            ))}
            <span className="min-w-2 flex-1" />
            <span className="inline-flex h-6 items-center rounded-full bg-paper-2 px-[9px] text-[12px] font-semibold text-ink-soft">
              Fraunces + DM Sans
            </span>
          </div>
          <p className="mt-3 text-[12.5px] text-muted">{visit}</p>
        </section>

        <section className="rounded-card border border-line bg-card p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">Team rules</h3>
            <span className="inline-flex h-6 items-center rounded-full bg-accent-soft px-[9px] text-[12px] font-semibold text-accent-ink">
              Proposed
            </span>
          </div>
          <Rule label="Lock logo + colors" checked={lock} onChange={setLock} />
          <Rule label="Agents edit own contact" checked={ownContact} onChange={setOwnContact} />
        </section>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid place-items-center rounded-card border border-line bg-paper-2 p-5">
          <div
            className="relative h-[310px] w-[240px] overflow-hidden rounded-[6px] text-[#F5F3EE] shadow-float"
            style={{ background: colors.ink }}
          >
            <div className="absolute left-[8%] right-[8%] top-[9%]">
              <div className="text-[9px] font-semibold uppercase tracking-[0.17em]" style={{ color: colors.accent }}>
                {profile.sample ? sampleBrochure.coverKicker : profile.company || "Your company"}
              </div>
              <div className="mt-1.5 font-serif text-[48px] font-normal leading-none">
                {profile.sample ? sampleBrochure.coverMark : "Brochure"}
              </div>
              <div className="mt-1 text-[8.4px] opacity-80">
                {profile.sample ? `${sampleBrochure.address} · ${sampleBrochure.cityLine}` : "Your listing"}
              </div>
              <div className="mt-2 font-serif text-[18px] font-normal" style={{ color: colors.accent }}>
                {profile.sample ? sampleBrochure.price : ""}
              </div>
            </div>
            {profile.sample ? (
              <img src={sampleBrochure.photo} alt="" className="absolute bottom-0 left-0 h-[42%] w-full object-cover" />
            ) : null}
          </div>
        </div>
        <section className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">Other kits</h3>
          <div className="mt-2">
            <KitRow
              name="Foliostead default"
              action="Use"
              onClick={() => {
                setColors(foliosteadColors);
                toast(visit);
              }}
            />
            <KitRow name="New kit" action="Create" onClick={() => toast("Nothing was stored.")} />
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue: string }) {
  const id = label.toLowerCase();
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5 text-[12.5px] font-semibold leading-[1.2] text-[#35383d]">
      {label}
      <input
        id={id}
        defaultValue={defaultValue}
        className="h-[42px] w-full rounded-[10px] border border-line-strong bg-white px-3 text-[14.5px] font-medium text-ink"
      />
    </label>
  );
}

function Rule({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2.5 border-b border-line py-[7px] text-[14px] last:border-b-0">
      <span className="text-[13px]">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-[22px] w-[38px] shrink-0 rounded-full",
          checked ? "bg-accent" : "bg-track",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] block size-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]",
            checked ? "left-[19px]" : "left-[3px]",
          )}
        />
      </button>
    </div>
  );
}

function KitRow({ name, action, onClick }: { name: string; action: string; onClick: () => void }) {
  return (
    <div className="flex items-center gap-3 border-b border-line py-[11px] last:border-b-0">
      <b className="flex-1 text-[13px]">{name}</b>
      <button type="button" className={appButtonClass("light", "sm")} onClick={onClick}>
        {action}
      </button>
    </div>
  );
}
