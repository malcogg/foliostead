"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftPhoto } from "@/lib/brochure-draft";
import { saveDraft, useIntakeDraft } from "./draft-client";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

const chapters = [
  "Arrival",
  "The residence",
  "Kitchen and den",
  "The primary suite",
  "On the water",
  "The community",
  "Details and contact",
];

export function PhotoChapters({ persist, draft: initial }: { persist: boolean; draft: BrochureDraft }) {
  const draft = useIntakeDraft(persist, initial);
  return <PhotoChaptersFields key={draft.photos.map((photo) => photo.id).join("|")} persist={persist} draft={draft} />;
}

function PhotoChaptersFields({ persist, draft }: { persist: boolean; draft: BrochureDraft }) {
  const router = useRouter();
  const toast = useToast();
  const [photos, setPhotos] = useState<DraftPhoto[]>(draft.photos);

  async function save(next = false) {
    try {
      await saveDraft(persist, draft, { photos });
      toast(persist ? "Photo names saved. Files stay on this device." : "Kept on this device");
      if (next) router.push(`/new/${draft.id}/branding`);
    } catch {
      toast("The draft was not saved.");
    }
  }

  return (
    <WizardShell step="photos" draftId={draft.id} persist={persist} onSave={() => void save()}>
      <StepHeading
        n={4}
        title="Your book, in chapters"
        extra={
          <button type="button" className={appButtonClass("light", "sm")} onClick={() => toast("Photo files stay on this device.")}>
            Add photos
          </button>
        }
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill>{photos.length} placed</Pill>
        <Pill>{chapters.length} chapters</Pill>
      </div>
      <div className="mt-4 grid gap-4 min-[761px]:grid-cols-4">
        {chapters.map((chapter, index) => {
          const placed = photos.filter((photo) => photo.chapter === chapter);
          return (
            <div key={chapter} className="rounded-card border border-line bg-card p-3.5">
              <div className="flex items-center justify-between text-[13px]">
                <b>
                  {index + 1}. {chapter}
                </b>
                <span className="text-[12px] text-muted">{placed.length}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {placed.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-paper-2 text-left text-[11px] font-semibold"
                    onClick={() =>
                      setPhotos((current) => current.map((row) => ({ ...row, cover: row.id === photo.id })))
                    }
                  >
                    <span className="absolute inset-x-1 bottom-1 truncate">{photo.name}</span>
                    {photo.cover ? <span className="absolute left-2 top-2 rounded bg-ink/70 px-1.5 py-0.5 text-white">Cover</span> : null}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <WizardFoot backHref={`/new/${draft.id}/details`}>
        <button type="button" className={appButtonClass("dark")} onClick={() => void save(true)}>
          Branding
        </button>
      </WizardFoot>
    </WizardShell>
  );
}
