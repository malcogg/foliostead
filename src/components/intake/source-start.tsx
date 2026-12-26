"use client";

import { Upload, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { IntakeLoader } from "./intake-loader";
import { readStoredCreateIntent, subscribeCreateIntent } from "@/lib/create-intent";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import { emptyFacts, LOCAL_DRAFT_ID, type BrochureDraft } from "@/lib/brochure-draft";
import { cn } from "@/lib/cn";
import type { ImportReview } from "@/lib/firecrawl-parse";
import { isBlockedSource, readHttpUrl } from "@/lib/source-blocklist";
import { writeLocalDraft } from "./draft-client";
import { IntakeHint } from "./hint";
import { SampleBookButton } from "./sample-book-button";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

async function finishDraft(id: string) {
  try {
    await fetch(`/api/brochures/${id}/generate`, { method: "POST" });
  } catch {
    // The editor still opens so the owner can add photos and facts.
  }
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
  const [files, setFiles] = useState<File[]>([]);
  const [rights, setRights] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failUrl, setFailUrl] = useState(failed ? "https://www.zillow.com/homedetails/…" : "");
  const [blockedUrl, setBlockedUrl] = useState("");
  const blocked = useMemo(() => isBlockedSource(text), [text]);
  const startHref = signedIn ? "/app/new" : "/new";

  async function uploadPhotos(id: string) {
    for (const file of files.slice(0, 24)) {
      const body = new FormData();
      body.set("file", file);
      await fetch(`/api/brochures/${id}/photos`, { method: "POST", body });
    }
  }

  async function openEditor(id: string) {
    await finishDraft(id);
    router.push(`/app/brochures/${id}/edit`);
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
          design: "editorial",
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
    await uploadPhotos(body.id);
    await openEditor(body.id);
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
    await openEditor(created.id);
  }

  async function build() {
    if (!rights) {
      toast("Confirm you have rights to the photos and facts.");
      return;
    }
    const value = text.trim();
    if (!value && files.length === 0) {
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
      const looksLikeAddress = /\d/.test(value);
      await createManual(looksLikeAddress ? value : value || "Untitled draft", looksLikeAddress ? "" : value, files.length ? "upload" : "manual");
    } finally {
      setBusy(false);
    }
  }

  if (blockedUrl) {
    return (
      <WizardShell step="source" draftId={null} persist={persist} onSave={() => toast(persist ? "Add a source to start the draft." : "Kept on this device")}>
        <StepHeading n={1} title="That host cannot be imported." />
        <div className="mt-6 rounded-card border border-line bg-card p-5">
          <p className="text-[14px] leading-relaxed">
            Zillow, Realtor.com, Redfin, and Homes.com cannot be imported. Upload photos or enter the details instead.
          </p>
          <input
            className="mt-3 h-[42px] w-full rounded-[10px] border border-line-strong bg-paper px-3 text-[14.5px] font-medium"
            value={blockedUrl}
            readOnly
            aria-label="Link"
          />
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
              <IntakeHint label="Unsupported source">
                Zillow, Realtor.com, Redfin and Homes.com don’t allow importing.
              </IntakeHint>
            </div>
            <input
              className="mt-3 h-[42px] w-full rounded-[10px] border border-err bg-[#FFF7F5] px-3 text-[14.5px] font-medium"
              value={failUrl || text}
              readOnly
              aria-label="Link"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={startHref} className={appButtonClass("dark", "sm")}>
                Paste my own page
              </Link>
            </div>
          </div>
          <div className="rounded-card border border-line bg-card p-5">
            <div className="flex items-center gap-2">
              <Pill tone="warn">Page blocked or timed out</Pill>
              <IntakeHint label="Import unavailable">
                This visit does not read listing pages. Enter the facts yourself. Nothing is charged.
              </IntakeHint>
            </div>
            <p className="mt-3 text-[13px] text-muted">No facts were imported. Blank fields stay blank.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className={appButtonClass("dark", "sm")}
                onClick={() => void createManual(text.trim() || "Untitled draft", "", "manual")}
              >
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
    <WizardShell step="source" draftId={null} persist={persist} onSave={() => toast(persist ? "Add a source to start the draft." : "Kept on this device")}>
      <StepHeading n={1} title="Build my brochure" />
      <p className="mt-2 max-w-[560px] text-[14px] text-muted">
        Paste an address, a page you own, or notes. Drop photos if you have them. Your first live preview draft is free.
      </p>
      <div className="mt-6 rounded-card border border-line bg-card p-5">
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Address, listing link, or notes
          <textarea
            className="min-h-[96px] w-full rounded-[10px] border border-line-strong px-3 py-2 text-[14.5px] font-medium"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="220 Lake Shore Drive, a page you own, or notes for Folio"
            aria-label="Address, listing link, or notes"
          />
        </label>
        {blocked ? <p className="mt-2 text-[12.5px] text-err">That host cannot be imported.</p> : null}
        <label
          className="mt-4 flex cursor-pointer flex-col items-center rounded-[14px] border-2 border-dashed border-line-strong bg-paper px-6 py-8 text-center"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            setFiles([...event.dataTransfer.files].filter((file) => file.type.startsWith("image/")).slice(0, 24));
          }}
        >
          <Upload aria-hidden className="text-muted" size={28} strokeWidth={1.8} />
          <b className="mt-2 block">Drop photos (optional)</b>
          <div className="mt-2 text-[12px] text-muted">JPG · PNG · WEBP</div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            aria-label="Drop photos"
            onChange={(event) => setFiles([...(event.target.files ?? [])].slice(0, 24))}
          />
          {files.length ? <p className="mt-2 text-[12.5px] text-muted">{files.length} photos ready</p> : null}
        </label>
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-[13px]">
          <input type="checkbox" checked={rights} onChange={(event) => setRights(event.target.checked)} />
          I own this page or have rights to its photos and facts
        </label>
        <button type="button" className={cn(appButtonClass("accent", "lg"), "mt-5")} disabled={busy} onClick={() => void build()}>
          Build my brochure
        </button>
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
      <IntakeLoader active={busy} />
      <WizardFoot backHref="/" note="Charged only at publish" />
    </WizardShell>
  );
}
