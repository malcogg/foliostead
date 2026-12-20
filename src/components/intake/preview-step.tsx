"use client";

import { useRouter } from "next/navigation";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft } from "@/lib/brochure-draft";
import { saveDraft, useIntakeDraft } from "./draft-client";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

export function PreviewStep({ persist, draft: initial }: { persist: boolean; draft: BrochureDraft }) {
  const draft = useIntakeDraft(persist, initial);
  const router = useRouter();
  const toast = useToast();

  async function create() {
    try {
      await saveDraft(persist, draft, {
        streetAddress: draft.streetAddress,
        city: draft.city,
        price: draft.price,
        facts: draft.facts,
        photos: draft.photos,
        brand: draft.brand,
        style: draft.style,
        rightsConfirmed: draft.rightsConfirmed,
      });
      if (!persist) {
        toast("Sign in to keep this brochure on your account.");
        return;
      }
      router.push(`/app/brochures/${draft.id}/edit`);
    } catch {
      toast("The brochure was not saved.");
    }
  }

  return (
    <WizardShell step="preview" draftId={draft.id} persist={persist} onSave={() => void create()}>
      <StepHeading n={8} title="Turn the pages" />
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill>{draft.photos.length} photos used</Pill>
        <Pill tone={draft.rightsConfirmed ? "ok" : "warn"}>{draft.rightsConfirmed ? "Facts confirmed" : "Facts not confirmed"}</Pill>
        <Pill>No floor plan page</Pill>
      </div>
      <div className="mt-6 grid items-start gap-4 min-[761px]:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-[6px] p-8 text-[#F5F3EE]" style={{ background: draft.brand.colors.ink }}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: draft.brand.colors.accent }}>
            Chapter 1 · Arrival
          </div>
          <div className="mt-3 font-serif text-[36px] leading-none">{draft.streetAddress || "Untitled draft"}</div>
          <p className="mt-3 max-w-md text-[14px] text-white/80">{draft.facts.description || "Blank fields stay blank."}</p>
          <div className="mt-6 text-[15px]">{draft.price}</div>
        </div>
        <div className="rounded-card border border-line bg-card p-5">
          <b>Preview of this draft</b>
          <p className="mt-2 text-[13px] text-muted">
            The magazine pages and PDF are made at publish. This screen shows the facts, photos, and brand you entered.
          </p>
          <div className="mt-3 text-[13px]">{draft.city}</div>
          <div className="text-[13px]">{draft.brand.companyName}</div>
        </div>
      </div>
      <WizardFoot backHref={`/new/${draft.id}/style`} note="Preview is free">
        <button type="button" className={appButtonClass("dark")} onClick={() => void create()}>
          Create brochure
        </button>
      </WizardFoot>
    </WizardShell>
  );
}
