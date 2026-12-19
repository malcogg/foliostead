"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftBrand } from "@/lib/brochure-draft";
import { saveDraft, useIntakeDraft } from "./draft-client";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

const swatches: { id: keyof DraftBrand["colors"]; label: string }[] = [
  { id: "paper", label: "Paper" },
  { id: "ink", label: "Ink" },
  { id: "accent", label: "Accent" },
  { id: "muted", label: "Muted" },
];

export function BrandingStep({ persist, draft: initial }: { persist: boolean; draft: BrochureDraft }) {
  const draft = useIntakeDraft(persist, initial);
  return <BrandingFields key={`${draft.brand.companyName}|${draft.streetAddress}`} persist={persist} draft={draft} />;
}

function BrandingFields({ persist, draft }: { persist: boolean; draft: BrochureDraft }) {
  const router = useRouter();
  const toast = useToast();
  const [brand, setBrand] = useState<DraftBrand>(draft.brand);

  async function save(next = false) {
    try {
      await saveDraft(persist, draft, { brand });
      toast(persist ? "Draft saved" : "Kept on this device");
      if (next) router.push(`/new/${draft.id}/style`);
    } catch {
      toast("The draft was not saved.");
    }
  }

  async function saveKit() {
    if (!persist) {
      toast("Sign in to store a brand kit.");
      return;
    }
    const response = await fetch("/api/account/brand", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        companyName: brand.companyName,
        contactName: brand.contactName,
        contactEmail: brand.contactEmail,
        contactPhone: brand.contactPhone,
        colors: brand.colors,
        lockBrand: true,
        agentsEditContact: true,
      }),
    });
    toast(response.ok ? "Brand kit saved" : "The brand kit was not saved.");
  }

  return (
    <WizardShell step="branding" draftId={draft.id} persist={persist} onSave={() => void save()}>
      <StepHeading
        n={5}
        title="Make it yours"
        extra={<Pill>{brand.companyName ? `Saved kit · ${brand.companyName}` : "Brand kit"}</Pill>}
      />
      <div className="mt-6 grid items-start gap-4 min-[761px]:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-card border border-line bg-card p-5">
          <h3 className="font-serif text-[19px] font-[450]">Brokerage</h3>
          {(
            [
              ["companyName", "Name"],
              ["contactPhone", "Phone"],
              ["contactEmail", "Email"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              {label}
              <input
                className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium"
                value={brand[key]}
                onChange={(event) => setBrand((current) => ({ ...current, [key]: event.target.value }))}
              />
            </label>
          ))}
          <h3 className="mt-5 font-serif text-[19px] font-[450]">Colors</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {swatches.map((swatch) => (
              <label key={swatch.id} className="flex items-center gap-2 text-[13px] font-semibold">
                <input
                  type="color"
                  value={brand.colors[swatch.id]}
                  onChange={(event) =>
                    setBrand((current) => ({
                      ...current,
                      colors: { ...current.colors, [swatch.id]: event.target.value },
                    }))
                  }
                />
                {swatch.label}
              </label>
            ))}
          </div>
          <button type="button" className={`${appButtonClass("light", "sm")} mt-4`} onClick={() => void saveKit()}>
            Save to brand kit
          </button>
        </div>
        <div
          className="relative min-h-[280px] overflow-hidden rounded-[6px] p-5 text-[#F5F3EE]"
          style={{ background: brand.colors.ink }}
        >
          <div className="text-[9px] font-semibold uppercase tracking-[0.17em]" style={{ color: brand.colors.accent }}>
            {draft.city || "City"}
          </div>
          <div className="mt-2 font-serif text-[28px]">{draft.streetAddress || "Address"}</div>
          <div className="mt-2 text-[13px]">{[draft.streetAddress, draft.city].filter(Boolean).join(" · ")}</div>
          <div className="mt-3 font-serif text-[18px]" style={{ color: brand.colors.accent }}>
            {draft.price}
          </div>
        </div>
      </div>
      <WizardFoot backHref={`/new/${draft.id}/photos`}>
        <button type="button" className={appButtonClass("dark")} onClick={() => void save(true)}>
          Style
        </button>
      </WizardFoot>
    </WizardShell>
  );
}
