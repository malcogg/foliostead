"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftPhoto } from "@/lib/brochure-draft";
import { allowedPhotoSrc } from "@/lib/editor-pages";
import { uploadBrochurePhoto } from "@/lib/photo-upload-client";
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
  const fileRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<DraftPhoto[]>(draft.photos);
  const [busy, setBusy] = useState(false);

  async function save(next = false) {
    try {
      await saveDraft(persist, draft, { photos });
      toast(persist ? "Photos saved." : "Kept on this device");
      if (next) router.push(`/new/${draft.id}/branding`);
    } catch {
      toast("The draft was not saved.");
    }
  }

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    if (!persist) {
      toast("Photo files stay on this device.");
      return;
    }
    setBusy(true);
    try {
      let next = photos;
      for (const file of files) {
        const chapter = chapters[Math.min(next.length, chapters.length - 1)] ?? "Arrival";
        const { response, payload } = await uploadBrochurePhoto(draft.id, file, chapter);
        if (response.status === 503) {
          toast("Photo upload is not connected yet.");
          return;
        }
        if (!response.ok || !payload.draft) {
          toast("The photo was not saved.");
          return;
        }
        next = payload.draft.photos;
        setPhotos(next);
      }
      toast("Photos saved.");
    } catch {
      toast("The photo was not saved.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <WizardShell step="details" draftId={draft.id} persist={persist} onSave={() => void save()}>
      <StepHeading
        n={4}
        title="Your book, in chapters"
        extra={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              onChange={(event) => void addFiles(event.target.files)}
            />
            <button
              type="button"
              className={appButtonClass("light", "sm")}
              disabled={busy}
              onClick={() => {
                if (!persist) {
                  toast("Photo files stay on this device.");
                  return;
                }
                fileRef.current?.click();
              }}
            >
              Add photos
            </button>
          </>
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
                    {photo.src && allowedPhotoSrc(photo.src) ? (
                      <img src={photo.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : null}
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
