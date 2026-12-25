"use client";

import { Check, Link2, Pencil, Play, Sparkles, Upload, X } from "lucide-react";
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
import { ImportReviewCard } from "./import-review";
import { SampleBookButton } from "./sample-book-button";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

type Tab = "link" | "upload" | "manual" | "folio";

const sampleUrl = "https://www.activelifeproperties.com/listing/220-lake-shore-dr-1008";

export function SourceStart({
  persist,
  signedIn,
  failed,
  startTab = "link",
  startQuery = "",
}: {
  persist: boolean;
  signedIn: boolean;
  failed: boolean;
  startTab?: Tab;
  startQuery?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const stored = useSyncExternalStore(subscribeCreateIntent, readStoredCreateIntent, () => null);
  const storedTab: Tab | null =
    stored?.kind === "url" ? "link" : stored?.kind === "files" ? "upload" : stored?.text ? "folio" : null;
  const [tabState, setTab] = useState<Tab | null>(null);
  const [urlState, setUrl] = useState<string | null>(null);
  const [folioState, setFolioAsk] = useState<string | null>(null);
  const tab = tabState ?? storedTab ?? startTab;
  const url = urlState ?? (stored?.kind === "url" ? stored.text : startQuery && startTab === "link" ? startQuery : persist ? "" : sampleUrl);
  const folioAsk = folioState ?? (stored?.kind === "ask" ? stored.text : startTab === "folio" ? startQuery : "");
  const [rights, setRights] = useState(true);
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [beds, setBeds] = useState("");
  const [baths, setBaths] = useState("");
  const [busy, setBusy] = useState(false);
  const [failUrl, setFailUrl] = useState(failed ? "https://www.zillow.com/homedetails/…" : "");
  const [blockedUrl, setBlockedUrl] = useState("");
  const [review, setReview] = useState<ImportReview | null>(null);
  const blocked = useMemo(() => isBlockedSource(url), [url]);

  async function create(sourceKind: "manual" | "upload", street = address) {
    if (!rights) {
      toast("Confirm you have rights to the photos and facts.");
      return;
    }
    if (sourceKind === "manual" && !street.trim()) {
      toast("Add the street address.");
      return;
    }
    setBusy(true);
    try {
      if (!persist) {
        const draft: BrochureDraft = {
          id: LOCAL_DRAFT_ID,
          streetAddress: street.trim() || "Untitled draft",
          city: "",
          price: price.trim(),
          kind: "draft-local",
          status: "draft",
          sourceKind,
          sourceUrl: "",
          rightsConfirmed: true,
          facts: { ...emptyFacts, beds: beds.trim(), baths: baths.trim() },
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
        router.push(`/new/${LOCAL_DRAFT_ID}/details`);
        return;
      }
      const response = await fetch("/api/brochures", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sourceKind,
          streetAddress: street,
          price,
          beds,
          baths,
          rightsConfirmed: true,
        }),
      });
      const body = (await response.json()) as { ok?: boolean; id?: string; error?: string };
      if (response.status === 401) {
        router.push("/sign-in");
        return;
      }
      if (!response.ok || !body.id) {
        toast("The draft was not saved.");
        return;
      }
      router.push(`/new/${body.id}/details`);
    } finally {
      setBusy(false);
    }
  }

  async function importLink() {
    if (!rights) {
      toast("Confirm you have rights to the photos and facts.");
      return;
    }
    const parsed = readHttpUrl(url);
    if (!parsed) {
      toast("Paste a page link.");
      return;
    }
    if (isBlockedSource(parsed)) {
      setBlockedUrl(parsed);
      return;
    }
    if (!persist) {
      setFailUrl(parsed);
      router.push("/new?state=failed");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/brochures/import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: parsed, rightsConfirmed: true }),
      });
      const body = (await response.json()) as { ok?: boolean; review?: ImportReview; message?: string; error?: string };
      if (response.status === 401) {
        router.push("/sign-in");
        return;
      }
      if (response.status === 400 && body.error === "blocked_host") {
        setBlockedUrl(parsed);
        return;
      }
      if (!response.ok || !body.review) {
        toast(body.message || "We couldn't import that link.");
        setFailUrl(parsed);
        return;
      }
      setReview(body.review);
    } catch {
      toast("We couldn't import that link.");
      setFailUrl(parsed);
    } finally {
      setBusy(false);
    }
  }

  if (review) {
    return (
      <ImportReviewCard
        persist={persist}
        review={review}
        onBack={() => setReview(null)}
        onCreated={(id, skippedPhotos) => {
          router.push(skippedPhotos ? `/new/${id}/details?skipped=${skippedPhotos}` : `/new/${id}/details`);
        }}
      />
    );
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
            <Link href="/new?tab=upload" className={appButtonClass("light", "sm")}>
              <Upload aria-hidden size={15} strokeWidth={1.8} /> Upload photos
            </Link>
            <Link href="/new?tab=manual" className={appButtonClass("dark", "sm")}>
              Enter details
            </Link>
          </div>
        </div>
        <WizardFoot backHref="/new" />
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
              value={failUrl || url}
              readOnly
              aria-label="Link"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/new" className={appButtonClass("dark", "sm")}>
                Paste my own page
              </Link>
              <Link href="/new?tab=upload" className={appButtonClass("light", "sm")}>
                <Upload aria-hidden size={15} strokeWidth={1.8} /> Upload photos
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
                className={appButtonClass("light", "sm")}
                onClick={() => toast("This visit does not read listing pages. Enter the facts yourself.")}
              >
                Try again
              </button>
              <button
                type="button"
                className={appButtonClass("dark", "sm")}
                onClick={() => void create("manual", address.trim() || "Untitled draft")}
              >
                Continue with what we found
              </button>
            </div>
          </div>
        </div>
        <WizardFoot backHref="/new" />
      </WizardShell>
    );
  }

  return (
    <WizardShell step="source" draftId={null} persist={persist} onSave={() => toast(persist ? "Add a source to start the draft." : "Kept on this device")}>
      <StepHeading n={1} title="Where should we start?" />
      <div className="mt-6 grid items-start gap-4 min-[761px]:grid-cols-[1.6fr_1fr]">
        <div className="rounded-card border border-line bg-card p-5">
          <div role="tablist" aria-label="Source" className="flex flex-wrap gap-1.5">
            {(
              [
                ["link", "Paste a link", Link2],
                ["upload", "Upload", Upload],
                ["manual", "Enter manually", Pencil],
                ["folio", "Ask Folio", Sparkles],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => {
                  if (tab === id) toast("You're on this tab");
                  else setTab(id);
                }}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
                  tab === id && "bg-ink text-white",
                )}
              >
                <Icon aria-hidden size={14} strokeWidth={1.8} />
                {label}
              </button>
            ))}
          </div>
          {tab === "link" ? (
            <div className="mt-4">
              <div className="flex flex-wrap gap-2">
                <input
                  className="h-[42px] min-w-0 flex-1 rounded-[10px] border border-line-strong bg-white px-3 text-[14.5px] font-medium"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  aria-label="Listing page link"
                />
                <button type="button" className={appButtonClass("dark")} disabled={busy} onClick={() => void importLink()}>
                  Import
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Pill tone="ok">
                  <Check aria-hidden size={13} strokeWidth={1.8} /> Your site · brokerage · IDX
                </Pill>
                <Pill tone="err">
                  <X aria-hidden size={13} strokeWidth={1.8} /> Zillow · Realtor.com · Redfin · Homes.com
                </Pill>
                <IntakeHint label="Blocked listing sites">
                  Their terms don’t allow importing. Paste your own page or upload instead.
                </IntakeHint>
              </div>
              {blocked ? <p className="mt-2 text-[12.5px] text-err">That host cannot be imported.</p> : null}
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-[13px]">
                <input type="checkbox" checked={rights} onChange={(event) => setRights(event.target.checked)} />
                I own this page or have rights to its photos and facts
              </label>
            </div>
          ) : null}
          {tab === "upload" ? (
            <div className="mt-4 rounded-[14px] border-2 border-dashed border-line-strong bg-paper px-6 py-8 text-center">
              <Upload aria-hidden className="mx-auto text-muted" size={28} strokeWidth={1.8} />
              <b className="mt-2 block">Drop photos, fact sheet or floor plan</b>
              <div className="mt-2 text-[12px] text-muted">JPG · PNG · WEBP · HEIC · PDF · MP4</div>
              <button type="button" className={cn(appButtonClass("light", "sm"), "mt-3")} onClick={() => void create("upload")}>
                Choose files
              </button>
            </div>
          ) : null}
          {tab === "folio" ? (
            <div className="mt-4">
              <textarea
                className="min-h-[96px] w-full rounded-[10px] border border-line-strong px-3 py-2 text-[14.5px] font-medium"
                value={folioAsk}
                onChange={(event) => setFolioAsk(event.target.value)}
                placeholder="Tell Folio what you're showcasing, paste a URL, or drop photos / a PDF…"
                aria-label="Ask Folio"
              />
              <button
                type="button"
                className={`${appButtonClass("accent", "sm")} mt-3`}
                onClick={() => {
                  if (/^https?:\/\//i.test(folioAsk.trim())) {
                    setUrl(folioAsk.trim());
                    setTab("link");
                    return;
                  }
                  void create("manual", folioAsk.trim() || "Untitled draft");
                }}
              >
                Ask Folio
              </button>
            </div>
          ) : null}
          {tab === "manual" ? (
            <div className="mt-4 grid gap-3 min-[761px]:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
                Address
                <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, city, ZIP" />
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
                Price
                <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$" />
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
                Beds
                <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={beds} onChange={(e) => setBeds(e.target.value)} />
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
                Baths
                <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={baths} onChange={(e) => setBaths(e.target.value)} />
              </label>
              <button type="button" className={cn(appButtonClass("light", "sm"), "justify-self-start")} onClick={() => void create("manual")}>
                Continue to details
              </button>
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-3">
          <div className="rounded-card border border-line bg-card p-5">
            <h3 className="font-serif text-[19px] font-[450]">You’ll need</h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-[13px]">
              <li>A page you own, or photos</li>
              <li>Originals, 2400 px+</li>
              <li>Headshot, logo, contact</li>
              <li>Floor plan file (optional)</li>
              <li>360° / walk capture (optional)</li>
            </ul>
          </div>
          {signedIn ? null : (
            <SampleBookButton className="flex items-center gap-2.5 rounded-card border border-line bg-card p-3.5 text-left">
              <Play aria-hidden size={16} strokeWidth={1.8} />
              <b className="flex-1 text-[13px]">Try the sample · Lake Shore #1008</b>
            </SampleBookButton>
          )}
          {signedIn ? null : (
            <div className="flex items-center gap-2 text-[13px]">
              <span className="text-muted">Have an account?</span>
              <Link href="/sign-in">
                <b>Sign in</b>
              </Link>
            </div>
          )}
        </div>
      </div>
      <IntakeLoader active={busy} />
      <WizardFoot backHref="/" note="Charged only at publish">
        <button
          type="button"
          className={appButtonClass("dark")}
          disabled={busy}
          onClick={() =>
            tab === "manual" || tab === "folio"
              ? void create("manual", tab === "folio" ? folioAsk.trim() || "Untitled draft" : address)
              : tab === "upload"
                ? void create("upload")
                : void importLink()
          }
        >
          {tab === "manual" ? "Continue" : tab === "folio" ? "Ask Folio" : "Import"}
        </button>
      </WizardFoot>
    </WizardShell>
  );
}
