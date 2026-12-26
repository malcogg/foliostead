"use client";

import { createContext, useContext, useMemo, useRef, useState } from "react";
import { allowedPhotoSrc } from "@/lib/editor-pages";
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
  persist?: boolean;
  colors?: BrandColors;
  lockBrand?: boolean;
  agentsEditContact?: boolean;
  logoSrc?: string;
  headshotSrc?: string;
};

const sampleProfile: BrandProfile = {
  company: sampleAgent.company,
  name: sampleAgent.name,
  email: sampleAgent.email,
  phone: sampleAgent.phone,
  sample: true,
};

type BrandDraft = {
  company: string;
  name: string;
  email: string;
  phone: string;
  colors: BrandColors;
  lock: boolean;
  ownContact: boolean;
  logoSrc: string;
  headshotSrc: string;
};

const BrandDraftContext = createContext<{
  persist: boolean;
  draft: BrandDraft;
  setDraft: (next: BrandDraft | ((current: BrandDraft) => BrandDraft)) => void;
} | null>(null);

function useBrandDraft() {
  const value = useContext(BrandDraftContext);
  if (!value) throw new Error("Brand kit is missing its draft.");
  return value;
}

export function BrandKitProvider({
  profile = sampleProfile,
  children,
}: {
  profile?: BrandProfile;
  children: React.ReactNode;
}) {
  const persist = Boolean(profile.persist) && !profile.sample;
  const [draft, setDraft] = useState<BrandDraft>({
    company: profile.company,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    colors: profile.colors ?? (profile.sample ? activeLifeColors : foliosteadColors),
    lock: profile.lockBrand ?? true,
    ownContact: profile.agentsEditContact ?? true,
    logoSrc: profile.logoSrc ?? "",
    headshotSrc: profile.headshotSrc ?? "",
  });
  const value = useMemo(() => ({ persist, draft, setDraft }), [persist, draft]);
  return <BrandDraftContext.Provider value={value}>{children}</BrandDraftContext.Provider>;
}

export function BrandSaveButton() {
  const toast = useToast();
  const { persist, draft } = useBrandDraft();
  const [pending, setPending] = useState(false);

  async function save() {
    if (!persist) {
      toast(visit);
      return;
    }
    if (pending) return;
    setPending(true);
    try {
      const response = await fetch("/api/account/brand", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          companyName: draft.company,
          contactName: draft.name,
          contactEmail: draft.email,
          contactPhone: draft.phone,
          colors: draft.colors,
          lockBrand: draft.lock,
          agentsEditContact: draft.ownContact,
        }),
      });
      const body = (await response.json()) as { ok?: boolean };
      toast(response.ok && body.ok ? "Saved" : "Could not save.");
    } catch {
      toast("Could not save.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button type="button" className={appButtonClass("dark", "sm")} onClick={() => void save()}>
      Save
    </button>
  );
}

export function BrandKitEditor({ profile = sampleProfile }: { profile?: BrandProfile }) {
  const toast = useToast();
  const { persist, draft, setDraft } = useBrandDraft();
  const [selected, setSelected] = useState<(typeof swatches)[number]["id"]>("paper");

  function pick(id: (typeof swatches)[number]["id"]) {
    setSelected(id);
    if (!persist) toast(visit);
  }

  return (
    <div data-app-ready="true" className="grid items-start gap-4 min-[761px]:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-4">
        <section className="rounded-card border border-line bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">
              {profile.sample ? "Active Life" : draft.company || "Your brand"}
            </h3>
            <span className="inline-flex h-6 items-center rounded-full bg-[var(--studio-solid-bg)] px-[9px] text-[12px] font-semibold text-[var(--studio-solid-ink)]">
              Default
            </span>
          </div>
          <div className="mt-3 grid gap-3 min-[761px]:grid-cols-2">
            <Field
              label="Company"
              value={draft.company}
              onChange={(company) => setDraft((current) => ({ ...current, company }))}
            />
            <Field label="Agent" value={draft.name} onChange={(name) => setDraft((current) => ({ ...current, name }))} />
            <Field
              label="Phone"
              value={draft.phone}
              onChange={(phone) => setDraft((current) => ({ ...current, phone }))}
            />
            <Field
              label="Email"
              value={draft.email}
              onChange={(email) => setDraft((current) => ({ ...current, email }))}
            />
          </div>
          <BrandMediaUploads sample={profile.sample} persist={persist} />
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
                  style={{ background: draft.colors[swatch.id] }}
                />
                <span className="text-[12px] text-muted">{swatch.label}</span>
              </button>
            ))}
            <span className="min-w-2 flex-1" />
            <span className="inline-flex h-6 items-center rounded-full bg-paper-2 px-[9px] text-[12px] font-semibold text-ink-soft">
              Fraunces + DM Sans
            </span>
          </div>
          <p className="mt-3 text-[12.5px] text-muted">{persist ? "Save writes this brand kit." : visit}</p>
        </section>

        <section className="rounded-card border border-line bg-card p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-serif text-[19px] font-[450] leading-[1.25]">Team rules</h3>
            <span className="inline-flex h-6 items-center rounded-full bg-accent-soft px-[9px] text-[12px] font-semibold text-accent-ink">
              Proposed
            </span>
          </div>
          <Rule
            label="Lock logo + colors"
            checked={draft.lock}
            onChange={(lock) => setDraft((current) => ({ ...current, lock }))}
          />
          <Rule
            label="Agents edit own contact"
            checked={draft.ownContact}
            onChange={(ownContact) => setDraft((current) => ({ ...current, ownContact }))}
          />
        </section>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid place-items-center rounded-card border border-line bg-paper-2 p-5">
          <div
            className="relative h-[310px] w-[240px] overflow-hidden rounded-[6px] text-[#F5F3EE] shadow-float"
            style={{ background: draft.colors.ink }}
          >
            <div className="absolute left-[8%] right-[8%] top-[9%]">
              <div className="text-[9px] font-semibold uppercase tracking-[0.17em]" style={{ color: draft.colors.accent }}>
                {profile.sample ? sampleBrochure.coverKicker : draft.company || "Your company"}
              </div>
              <div className="mt-1.5 font-serif text-[48px] font-normal leading-none">
                {profile.sample ? sampleBrochure.coverMark : "Brochure"}
              </div>
              <div className="mt-1 text-[8.4px] opacity-80">
                {profile.sample ? `${sampleBrochure.address} · ${sampleBrochure.cityLine}` : "Your listing"}
              </div>
              <div className="mt-2 font-serif text-[18px] font-normal" style={{ color: draft.colors.accent }}>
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
                setDraft((current) => ({ ...current, colors: foliosteadColors }));
                if (!persist) toast(visit);
              }}
            />
            <KitRow name="New kit" action="Create" onClick={() => toast("Nothing was stored.")} />
          </div>
        </section>
      </div>
    </div>
  );
}

function BrandMediaUploads({ sample, persist }: { sample: boolean; persist: boolean }) {
  const toast = useToast();
  const { draft, setDraft } = useBrandDraft();
  const logoRef = useRef<HTMLInputElement>(null);
  const headshotRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(kind: "logo" | "headshot", file: File | undefined) {
    if (!file) return;
    if (!persist) {
      toast("Nothing was stored.");
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.set("kind", kind);
      body.set("file", file);
      const response = await fetch("/api/account/brand/media", { method: "POST", body });
      const payload = (await response.json()) as { ok?: boolean; src?: string };
      if (response.status === 503) {
        toast("Upload is not connected yet.");
        return;
      }
      if (!response.ok || !payload.ok || !payload.src || !allowedPhotoSrc(payload.src)) {
        toast("The image was not saved.");
        return;
      }
      setDraft((current) =>
        kind === "logo" ? { ...current, logoSrc: payload.src! } : { ...current, headshotSrc: payload.src! },
      );
      toast("Saved");
    } catch {
      toast("The image was not saved.");
    } finally {
      setBusy(false);
    }
  }

  const headshot = sample ? sampleAgent.photo : draft.headshotSrc;
  const logo = sample ? sampleAgent.logo : draft.logoSrc;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3.5">
      {headshot && (sample || allowedPhotoSrc(headshot)) ? (
        <img src={headshot} alt="" className="size-[52px] rounded-full object-cover object-[center_18%]" />
      ) : null}
      {logo && (sample || allowedPhotoSrc(logo)) ? (
        <div className="rounded-[10px] bg-navy px-3 py-2">
          <img src={logo} alt="" className="h-8 w-auto" />
        </div>
      ) : null}
      <input
        ref={headshotRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => void upload("headshot", event.target.files?.[0])}
      />
      <input
        ref={logoRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => void upload("logo", event.target.files?.[0])}
      />
      {sample || !persist ? (
        <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast("Nothing was stored.")}>
          Upload
        </button>
      ) : (
        <>
          <button
            type="button"
            className={appButtonClass("light", "sm")}
            disabled={busy}
            onClick={() => headshotRef.current?.click()}
          >
            Upload headshot
          </button>
          <button
            type="button"
            className={appButtonClass("light", "sm")}
            disabled={busy}
            onClick={() => logoRef.current?.click()}
          >
            Upload logo
          </button>
        </>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const id = label.toLowerCase();
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5 text-[12.5px] font-semibold leading-[1.2] text-[#35383d]">
      {label}
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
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
