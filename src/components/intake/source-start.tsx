"use client";

import { Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { LiveBuilderLoader } from "./live-builder-loader";
import { readStoredCreateIntent, subscribeCreateIntent } from "@/lib/create-intent";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import { emptyFacts, LOCAL_DRAFT_ID, type BrochureDraft } from "@/lib/brochure-draft";
import { cn } from "@/lib/cn";
import type { ImportReview } from "@/lib/firecrawl-parse";
import { uploadBrochurePhoto } from "@/lib/photo-upload-client";
import { sanitizePastedSource } from "@/lib/sanitize-pasted-source";
import { isBlockedSource, readHttpUrl } from "@/lib/source-blocklist";
import { writeLocalDraft } from "./draft-client";
import { IntakeHint } from "./hint";
import { SampleBookButton } from "./sample-book-button";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

type LocalPhoto = { id: string; file: File; url: string };

function streetFromPrompt(value: string) {
  const line = value.split("\n")[0]?.trim() ?? "";
  if (/\d/.test(line) && line.length <= 80 && !readHttpUrl(line)) return line.slice(0, 180);
  return value.trim().slice(0, 180) || "Untitled draft";
}

export function SourceStart({
  persist,
  signedIn,
  failed,
  startQuery = "",
}: {
  persist: boolean;
  signedIn: boolean;
  failed: boolean;
  startTab?: "link" | "upload" | "manual" | "folio";
  startQuery?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const stored = useSyncExternalStore(subscribeCreateIntent, readStoredCreateIntent, () => null);
  const [textState, setText] = useState<string | null>(null);
  const text = textState ?? stored?.text ?? startQuery;
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [rights, setRights] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loaderStep, setLoaderStep] = useState(0);
  const [loaderStatus, setLoaderStatus] = useState("Preparing your Studio…");
  const [failUrl, setFailUrl] = useState(failed ? "https://www.zillow.com/homedetails/…" : "");
  const [blockedUrl, setBlockedUrl] = useState("");
  const blocked = useMemo(() => isBlockedSource(text), [text]);
  const startHref = signedIn ? "/app/new" : "/new";

  function addFiles(list: FileList | File[]) {
    const next = [...list]
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, 24)
      .map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}`, file, url: URL.createObjectURL(file) }));
    setPhotos((current) => [...current, ...next].slice(0, 24));
  }

  async function uploadPhotos(id: string) {
    for (const photo of photos.slice(0, 24)) {
      await uploadBrochurePhoto(id, photo.file, "Arrival");
    }
  }

  async function openEditor(id: string, prompt: string) {
    try {
      sessionStorage.setItem("fs-build-prompt", prompt);
    } catch {
      // The editor still opens if session storage is blocked.
    }
    router.push(`/app/brochures/${id}/edit?building=1`);
  }

  async function createManual(street: string, notes: string, sourceKind: "manual" | "upload") {
    if (!persist) {
      const draft: BrochureDraft = {
        id: LOCAL_DRAFT_ID,
        streetAddress: street.trim() || "Untitled draft",
        city: "",
        price: "",
        kind: "draft-local",
        status: "draft",
        sourceKind,
        sourceUrl: "",
        rightsConfirmed: true,
        facts: { ...emptyFacts, description: notes },
        photos: [],
        brand: {
          companyName: "",
          contactName: "",
          contactPhone: "",
          contactEmail: "",
          logoSrc: "",
          headshotSrc: "",
          colors: { paper: "#F6F5F1", ink: "#0C0D0F", accent: "#FF5A1F", muted: "#6B6E73" },
        },
        style: {
          layout: "wide",
          format: "flipbook",
          design: "classic",
          pack: "classic",
          theater: true,
          links: true,
          wide: true,
          chapters: true,
          readingLight: true,
          dragTurn: true,
          photoMotion: true,
          matchingPdf: true,
        },
        pages: [],
      };
      writeLocalDraft(draft);
      router.push("/app/brochures/local/edit");
      return;
    }
    setLoaderStep(0);
    setLoaderStatus("Saving your draft…");
    const response = await fetch("/api/brochures", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sourceKind,
        streetAddress: street,
        facts: { description: notes },
        rightsConfirmed: true,
      }),
    });
    const body = (await response.json()) as { ok?: boolean; id?: string };
    if (response.status === 401) {
      router.push("/sign-in");
      return;
    }
    if (!response.ok || !body.id) {
      toast("The draft was not saved.");
      return;
    }
    setLoaderStep(1);
    setLoaderStatus(`Reading ${photos.length} uploaded photos…`);
    await uploadPhotos(body.id);
    setLoaderStep(2);
    setLoaderStatus("Opening the Studio…");
    await openEditor(body.id, notes || street);
  }

  async function importAndOpen(url: string) {
    const response = await fetch("/api/brochures/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url, rightsConfirmed: true }),
    });
    const body = (await response.json()) as { ok?: boolean; review?: ImportReview; message?: string; error?: string };
    if (response.status === 401) {
      router.push("/sign-in");
      return;
    }
    if (response.status === 400 && body.error === "blocked_host") {
      setBlockedUrl(url);
      return;
    }
    if (!response.ok || !body.review) {
      toast(body.message || "We couldn't import that link.");
      setFailUrl(url);
      return;
    }
    const review = body.review;
    const confirm = await fetch("/api/brochures/import/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sourceUrl: review.sourceUrl,
        streetAddress: review.streetAddress,
        city: review.city,
        price: review.price,
        facts: review.facts,
        photoUrls: review.photos.map((photo) => photo.url),
        rightsConfirmed: true,
      }),
    });
    const created = (await confirm.json()) as { ok?: boolean; id?: string };
    if (!confirm.ok || !created.id) {
      toast("The draft was not saved.");
      return;
    }
    await uploadPhotos(created.id);
    await openEditor(created.id, text.trim());
  }

  async function build() {
    if (!rights) {
      toast("Confirm you have rights to the photos and facts.");
      return;
    }
    const value = text.trim();
    if (!value && photos.length === 0) {
      toast("Add an address, a page link, or notes.");
      return;
    }
    const parsed = readHttpUrl(value);
    if (parsed && isBlockedSource(parsed)) {
      setBlockedUrl(parsed);
      return;
    }
    if (parsed && !persist) {
      setFailUrl(parsed);
      router.push(`${startHref}?state=failed`);
      return;
    }
    setBusy(true);
    try {
      if (parsed) {
        await importAndOpen(parsed);
        return;
      }
      const notes = sanitizePastedSource(value);
      await createManual(streetFromPrompt(notes), notes, photos.length ? "upload" : "manual");
    } finally {
      setBusy(false);
    }
  }

  const photoStrip = (
    <div className="flex flex-wrap items-stretch gap-2.5 px-1 py-2">
      {photos.map((photo, index) => (
        <div key={photo.id} className="fs-thumb-pop relative h-[70px] w-[92px] overflow-hidden rounded-[10px] border border-[var(--studio-border)]">
          <img src={photo.url} alt="" className="h-full w-full object-cover" />
          <span className="absolute bottom-1 left-1 rounded-[5px] bg-black/60 px-1 text-[9px] text-white">{index + 1}</span>
          <button
            type="button"
            aria-label="Remove photo"
            className="absolute right-1 top-1 grid size-[18px] place-items-center rounded-full bg-black/75 text-white"
            onClick={() => setPhotos((current) => current.filter((item) => item.id !== photo.id))}
          >
            <X aria-hidden size={10} strokeWidth={2.4} />
          </button>
        </div>
      ))}
      <label className="flex h-[70px] w-[92px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed border-[var(--studio-border)] text-[10.5px] text-[var(--studio-muted)]">
        <Plus aria-hidden size={16} strokeWidth={1.7} />
        Add photos
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          aria-label="Add photos"
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );

  if (busy) {
    return <LiveBuilderLoader status={loaderStatus} step={loaderStep} />;
  }

  if (blockedUrl) {
    return (
      <WizardShell step="source" draftId={null} persist={persist} onSave={() => toast(persist ? "Add a source to start the draft." : "Kept on this device")}>
        <StepHeading n={1} title="That host cannot be imported." />
        <div className="mt-6 rounded-card border border-line bg-card p-5">
          <p className="text-[14px] leading-relaxed">
            Zillow, Realtor.com, Redfin, and Homes.com cannot be imported. Upload photos or enter the details instead.
          </p>
          <input className="mt-3 h-[42px] w-full rounded-[10px] border border-line-strong bg-paper px-3 text-[14.5px] font-medium" value={blockedUrl} readOnly aria-label="Link" />
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => setBlockedUrl("")}>
              Paste another link
            </button>
          </div>
        </div>
        <WizardFoot backHref={startHref} />
      </WizardShell>
    );
  }

  if (failUrl || failed) {
    return (
      <WizardShell step="source" draftId={null} persist={persist} onSave={() => toast(persist ? "Draft saved" : "Kept on this device")}>
        <StepHeading n={1} title="We couldn’t import that link." />
        <div className="mt-6 grid gap-4 min-[761px]:grid-cols-2">
          <div className="rounded-card border border-line bg-card p-5">
            <div className="flex items-center gap-2">
              <Pill tone="err">
                <X aria-hidden size={13} strokeWidth={1.8} /> Unsupported source
              </Pill>
              <IntakeHint label="Unsupported source">Zillow, Realtor.com, Redfin and Homes.com don’t allow importing.</IntakeHint>
            </div>
            <input className="mt-3 h-[42px] w-full rounded-[10px] border border-err bg-[#FFF7F5] px-3 text-[14.5px] font-medium" value={failUrl || text} readOnly aria-label="Link" />
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={startHref} className={appButtonClass("dark", "sm")}>
                Paste my own page
              </Link>
            </div>
          </div>
          <div className="rounded-card border border-line bg-card p-5">
            <p className="mt-3 text-[13px] text-muted">No facts were imported. Blank fields stay blank.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={appButtonClass("dark", "sm")} onClick={() => void createManual(text.trim() || "Untitled draft", "", "manual")}>
                Continue with what we found
              </button>
            </div>
          </div>
        </div>
        <WizardFoot backHref={startHref} />
      </WizardShell>
    );
  }

  return (
    <div
      className="flex min-h-full flex-1 items-center justify-center px-6 py-8"
      data-app-ready="true"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        addFiles(event.dataTransfer.files);
      }}
    >
      <div className="w-[min(720px,100%)]">
        <div className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-accent">New brochure · Ask Folio</div>
        <h1 className="mt-3 font-serif text-[42px] font-[350] leading-[1.05] tracking-[-0.015em]">What should we build?</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--studio-muted)]">
          Describe the brochure in your own words and drop in your photos — Folio designs it live, page by page, right in the Studio.
        </p>
        <div className="mt-5 rounded-[18px] border border-[var(--studio-border)] bg-[var(--studio-panel)] p-3.5 shadow-[0_18px_40px_-26px_rgba(0,0,0,.35)]">
          <textarea
            className="min-h-[118px] w-full resize-none bg-transparent px-1.5 py-1 text-[14.5px] leading-[1.6] outline-none"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Describe your property, project, or paste a listing URL you own..."
            aria-label="Address, listing link, or notes"
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                void build();
              }
            }}
          />
          {photoStrip}
          {blocked ? <p className="mt-2 text-[12.5px] text-err">That host cannot be imported.</p> : null}
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[var(--studio-border)] pt-2.5">
            <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--studio-border)] px-2.5 text-[12px]">
              <Plus aria-hidden size={13} strokeWidth={1.8} />
              Add photos
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(event) => {
                  if (event.target.files) addFiles(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
            <label className="ml-auto flex cursor-pointer items-center gap-2 text-[12px] text-[var(--studio-muted)]">
              <input type="checkbox" checked={rights} onChange={(event) => setRights(event.target.checked)} />
              I own this page or have rights to its photos and facts
            </label>
            <button type="button" className={cn(appButtonClass("accent", "md"), "rounded-[11px]")} disabled={busy} onClick={() => void build()}>
              Build my brochure
            </button>
          </div>
        </div>
        {signedIn ? null : (
          <div className="mt-4 flex flex-col gap-3">
            <SampleBookButton className="flex items-center gap-2.5 rounded-card border border-line bg-card p-3.5 text-left">
              <b className="flex-1 text-[13px]">Try the sample · Lake Shore #1008</b>
            </SampleBookButton>
            <div className="flex items-center gap-2 text-[13px]">
              <span className="text-muted">Have an account?</span>
              <Link href="/sign-in">
                <b>Sign in</b>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
