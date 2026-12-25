"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftFacts, DraftPhoto } from "@/lib/brochure-draft";
import { cn } from "@/lib/cn";
import { allowedPhotoSrc } from "@/lib/editor-pages";
import { uploadBrochurePhoto } from "@/lib/photo-upload-client";
import { generateDraftPages, saveDraft, useIntakeDraft } from "./draft-client";
import { IntakeHint } from "./hint";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

const fields: { key: keyof DraftFacts | "streetAddress" | "city" | "price"; label: string; optional?: boolean }[] = [
  { key: "streetAddress", label: "Address" },
  { key: "city", label: "City, ZIP" },
  { key: "price", label: "Price" },
  { key: "beds", label: "Beds" },
  { key: "baths", label: "Baths" },
  { key: "sqft", label: "Sq ft" },
  { key: "built", label: "Built" },
  { key: "pricePerSqft", label: "$/sq ft" },
  { key: "hoa", label: "HOA" },
  { key: "mls", label: "MLS #" },
  { key: "parking", label: "Parking", optional: true },
  { key: "openHouse", label: "Open house", optional: true },
];

export const INTAKE_CHAPTERS = ["Arrival / Cover", "Overview", "Gallery", "Highlights", "Details & contact"] as const;

function editorHref(id: string) {
  return `/app/brochures/${id}/edit`;
}

export function DetailsPhotosStep({
  persist,
  draft: initial,
  skippedPhotos = 0,
}: {
  persist: boolean;
  draft: BrochureDraft;
  skippedPhotos?: number;
}) {
  const draft = useIntakeDraft(persist, initial);
  return (
    <DetailsPhotosFields
      key={`${draft.streetAddress}|${draft.price}|${draft.photos.map((photo) => photo.id).join("|")}`}
      persist={persist}
      draft={draft}
      skippedPhotos={skippedPhotos}
    />
  );
}

function DetailsPhotosFields({
  persist,
  draft,
  skippedPhotos,
}: {
  persist: boolean;
  draft: BrochureDraft;
  skippedPhotos: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const planRef = useRef<HTMLInputElement>(null);
  const [streetAddress, setStreetAddress] = useState(draft.streetAddress === "Untitled draft" ? "" : draft.streetAddress);
  const [city, setCity] = useState(draft.city);
  const [price, setPrice] = useState(draft.price);
  const [facts, setFacts] = useState<DraftFacts>(draft.facts);
  const [feature, setFeature] = useState("");
  const [confirm, setConfirm] = useState(draft.rightsConfirmed);
  const [photos, setPhotos] = useState<DraftPhoto[]>(draft.photos);
  const [busy, setBusy] = useState(false);
  const [preflight, setPreflight] = useState("");
  const missing = useMemo(() => {
    let count = 0;
    if (!streetAddress.trim()) count += 1;
    if (!price.trim()) count += 1;
    return count;
  }, [price, streetAddress]);

  function valueFor(key: (typeof fields)[number]["key"]) {
    if (key === "streetAddress") return streetAddress;
    if (key === "city") return city;
    if (key === "price") return price;
    const value = facts[key];
    return typeof value === "string" ? value : "";
  }

  function setValue(key: (typeof fields)[number]["key"], value: string) {
    if (key === "streetAddress") setStreetAddress(value);
    else if (key === "city") setCity(value);
    else if (key === "price") setPrice(value);
    else setFacts((current) => ({ ...current, [key]: value }));
  }

  async function save(next = false) {
    if (next && !confirm) {
      toast("Confirm these facts and photo rights.");
      return;
    }
    try {
      await saveDraft(persist, draft, {
        streetAddress,
        city,
        price,
        rightsConfirmed: confirm,
        facts,
        photos,
      });
      toast(persist ? "Draft saved" : "Kept on this device");
      if (next) router.push(`/new/${draft.id}/style`);
    } catch {
      toast("The draft was not saved.");
    }
  }

  async function openEditor() {
    if (!persist) {
      router.push(editorHref(draft.id));
      return;
    }
    if (!confirm) {
      toast("Confirm these facts and photo rights.");
      return;
    }
    try {
      await saveDraft(persist, draft, {
        streetAddress,
        city,
        price,
        rightsConfirmed: confirm,
        facts,
        photos,
      });
      const generated = await generateDraftPages(persist, draft.id);
      if (!generated.ok) {
        setPreflight(generated.message);
        toast(generated.message);
        return;
      }
      setPreflight("");
      router.push(editorHref(draft.id));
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
        const chapter = INTAKE_CHAPTERS[Math.min(next.length, INTAKE_CHAPTERS.length - 1)] ?? "Arrival / Cover";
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

  async function addPlan(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (!persist) {
      toast("Photo files stay on this device.");
      return;
    }
    setBusy(true);
    try {
      const { response, payload } = await uploadBrochurePhoto(draft.id, file, "Floor plan");
      if (response.status === 503) {
        toast("Photo upload is not connected yet.");
        return;
      }
      if (!response.ok || !payload.draft) {
        toast("The floor plan was not saved.");
        return;
      }
      setPhotos(payload.draft.photos);
      toast("Floor plan saved.");
    } catch {
      toast("The floor plan was not saved.");
    } finally {
      setBusy(false);
      if (planRef.current) planRef.current.value = "";
    }
  }

  return (
    <WizardShell step="details" draftId={draft.id} persist={persist} onSave={() => void save()}>
      <StepHeading
        n={2}
        title="Details & Photos"
        extra={
          <div className="flex items-center gap-2">
            {missing ? <Pill tone="warn">{missing} missing</Pill> : <Pill tone="ok">Facts entered</Pill>}
            <IntakeHint label="Fact rules">Nothing renders until you confirm. We never guess rooms, prices or places.</IntakeHint>
          </div>
        }
      />
      {skippedPhotos ? (
        <p className="mt-3 text-[13px] text-warn" role="status">
          {skippedPhotos} photo{skippedPhotos === 1 ? "" : "s"} could not be downloaded.
        </p>
      ) : null}
      {preflight ? <p className="mt-3 text-[13px] text-warn">{preflight}</p> : null}
      <div className="mt-6 grid items-start gap-4 min-[761px]:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="rounded-card border border-line bg-card p-5">
            <h3 className="font-serif text-[19px] font-[450]">Property</h3>
            <div className="mt-3 grid gap-3 min-[761px]:grid-cols-3">
              {fields.map((field) => {
                const value = valueFor(field.key);
                const blank = !value.trim();
                return (
                  <label key={field.key} className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
                    <span className="flex items-center gap-1.5">
                      {field.label}
                      {blank && field.optional ? (
                        <span className="rounded-[5px] bg-warn-soft px-1.5 py-0.5 text-[10px] uppercase text-warn">Missing</span>
                      ) : null}
                    </span>
                    <input
                      className={cn(
                        "h-[42px] rounded-[10px] border border-line-strong px-3 font-medium",
                        blank && field.optional && "border-warn bg-[#FFFBF2]",
                      )}
                      value={value}
                      placeholder={field.optional ? "Optional" : ""}
                      onChange={(event) => setValue(field.key, event.target.value)}
                    />
                  </label>
                );
              })}
            </div>
          </div>
          <div className="rounded-card border border-line bg-card p-5">
            <h3 className="font-serif text-[19px] font-[450]">Description</h3>
            <textarea
              className="mt-3 min-h-[88px] w-full rounded-[10px] border border-line-strong px-3 py-2.5 text-[14.5px] font-medium"
              value={facts.description}
              onChange={(event) => setFacts((current) => ({ ...current, description: event.target.value }))}
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {facts.features.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="inline-flex h-6 items-center gap-1 rounded-full bg-paper-2 px-2 text-[12px] font-semibold"
                  onClick={() => setFacts((current) => ({ ...current, features: current.features.filter((row) => row !== item) }))}
                >
                  {item} ×
                </button>
              ))}
              <input
                className="h-7 rounded-full border border-line-strong px-2 text-[12.5px]"
                value={feature}
                placeholder="Add"
                aria-label="Add feature"
                onChange={(event) => setFeature(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  const next = feature.trim();
                  if (!next) return;
                  setFacts((current) => ({ ...current, features: [...current.features, next] }));
                  setFeature("");
                }}
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="rounded-card border border-line bg-card p-5">
            <b>{draft.brand.contactName || "Your name"}</b>
            <div className="text-[12px] text-muted">{draft.brand.companyName || "Your company"}</div>
            <label className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              Brand kit
              <select className="h-[42px] rounded-[10px] border border-line-strong bg-white px-3 font-medium" defaultValue="account">
                <option value="account">{draft.brand.companyName || "Account brand kit"}</option>
                <option value="default">Foliostead default</option>
              </select>
            </label>
            <label className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              Phone
              <input
                className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium"
                value={facts.phone}
                onChange={(e) => setFacts((c) => ({ ...c, phone: e.target.value }))}
              />
            </label>
            <label className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              Email
              <input
                className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium"
                value={facts.email}
                onChange={(e) => setFacts((c) => ({ ...c, email: e.target.value }))}
              />
            </label>
            <label className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              License #
              <input
                className="h-[42px] rounded-[10px] border border-warn bg-[#FFFBF2] px-3 font-medium"
                value={facts.license}
                placeholder="Optional"
                onChange={(e) => setFacts((c) => ({ ...c, license: e.target.value }))}
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
            I confirm these facts and photo rights
          </label>
        </div>
      </div>

      <div className="mt-6 rounded-card border border-line bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-[19px] font-[450]">Photos</h3>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(event) => void addFiles(event.target.files)}
          />
          <div className="flex flex-wrap gap-2">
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
            <input
              ref={planRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(event) => void addPlan(event.target.files)}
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
                planRef.current?.click();
              }}
            >
              Add floor plan
            </button>
          </div>
        </div>
        {photos.some((photo) => /floor\s*plan|site\s*map/i.test(photo.chapter)) ? (
          <p className="mt-3 text-[13px] text-muted">Floor plan file saved. The plan page uses that file only.</p>
        ) : (
          <p className="mt-3 text-[13px] text-muted">A floor plan page appears only after you upload a plan file.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill>{photos.length} placed</Pill>
          <Pill>{INTAKE_CHAPTERS.length} chapters</Pill>
        </div>
        <div className="mt-4 grid gap-4 min-[761px]:grid-cols-5">
          {INTAKE_CHAPTERS.map((chapter, index) => {
            const placed = photos.filter((photo) => photo.chapter === chapter);
            return (
              <div key={chapter} className="rounded-card border border-line bg-paper p-3.5">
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
                      onClick={() => setPhotos((current) => current.map((row) => ({ ...row, cover: row.id === photo.id })))}
                    >
                      {photo.src && allowedPhotoSrc(photo.src) ? (
                        <img src={photo.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      ) : null}
                      <span className="absolute inset-x-1 bottom-1 truncate">{photo.name}</span>
                      {photo.cover ? (
                        <span className="absolute left-2 top-2 rounded bg-ink/70 px-1.5 py-0.5 text-white">Cover</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <WizardFoot backHref="/new">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={appButtonClass("light")} onClick={() => void openEditor()}>
            Open in Editor
          </button>
          <button type="button" className={appButtonClass("dark")} onClick={() => void save(true)}>
            Format & Style
          </button>
        </div>
      </WizardFoot>
    </WizardShell>
  );
}
