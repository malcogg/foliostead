"use client";

import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { useToast } from "@/components/ui/toast";
import type { DraftFacts } from "@/lib/brochure-draft";
import type { ImportReview } from "@/lib/firecrawl-parse";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

const fields: { key: keyof DraftFacts | "streetAddress" | "city" | "price"; label: string }[] = [
  { key: "streetAddress", label: "Title / address" },
  { key: "city", label: "City" },
  { key: "price", label: "Price" },
  { key: "beds", label: "Beds" },
  { key: "baths", label: "Baths" },
  { key: "sqft", label: "Sq ft" },
  { key: "built", label: "Built" },
];

export function ImportReviewCard({
  persist,
  review,
  onBack,
  onCreated,
}: {
  persist: boolean;
  review: ImportReview;
  onBack: () => void;
  onCreated: (id: string, skippedPhotos: number) => void;
}) {
  const toast = useToast();
  const [streetAddress, setStreetAddress] = useState(review.streetAddress);
  const [city, setCity] = useState(review.city);
  const [price, setPrice] = useState(review.price);
  const [facts, setFacts] = useState<DraftFacts>(review.facts);
  const [features, setFeatures] = useState(review.facts.features.join("\n"));
  const [selected, setSelected] = useState<Record<string, boolean>>(
    Object.fromEntries(review.photos.map((photo) => [photo.url, true])),
  );
  const [busy, setBusy] = useState(false);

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

  async function confirm() {
    if (!streetAddress.trim()) {
      toast("Add a title or address.");
      return;
    }
    setBusy(true);
    try {
      const photoUrls = review.photos.filter((photo) => selected[photo.url]).map((photo) => photo.url);
      const response = await fetch("/api/brochures/import/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sourceUrl: review.sourceUrl,
          streetAddress,
          city,
          price,
          rightsConfirmed: true,
          facts: {
            ...facts,
            features: features
              .split("\n")
              .map((item) => item.trim())
              .filter(Boolean),
          },
          photoUrls,
        }),
      });
      const body = (await response.json()) as { ok?: boolean; id?: string; skippedPhotos?: number; error?: string };
      if (response.status === 401) {
        toast("Sign in to keep this draft.");
        return;
      }
      if (!response.ok || !body.id) {
        toast("The draft was not saved.");
        return;
      }
      onCreated(body.id, body.skippedPhotos ?? 0);
    } catch {
      toast("The draft was not saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <WizardShell step="source" draftId={null} persist={persist} onSave={() => toast("Confirm the facts to start the draft.")}>
      <StepHeading n={1} title="Here’s what we found" />
      <p className="mt-2 text-[13px] text-muted">Edit any field, and uncheck photos you do not want in the book.</p>
      <div className="mt-6 grid gap-3 min-[761px]:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
            {field.label}
            <input
              className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium"
              value={valueFor(field.key)}
              onChange={(event) => setValue(field.key, event.target.value)}
            />
          </label>
        ))}
      </div>
      <label className="mt-4 flex flex-col gap-1.5 text-[12.5px] font-semibold">
        Description
        <textarea
          className="min-h-[120px] rounded-[10px] border border-line-strong px-3 py-2.5 font-medium"
          value={facts.description}
          onChange={(event) => setFacts((current) => ({ ...current, description: event.target.value }))}
        />
      </label>
      <label className="mt-4 flex flex-col gap-1.5 text-[12.5px] font-semibold">
        Highlights
        <textarea
          className="min-h-[96px] rounded-[10px] border border-line-strong px-3 py-2.5 font-medium"
          value={features}
          onChange={(event) => setFeatures(event.target.value)}
        />
      </label>
      <div className="mt-5 grid grid-cols-2 gap-3 min-[761px]:grid-cols-4">
        {review.photos.map((photo) => (
          <label key={photo.url} className="overflow-hidden rounded-[12px] border border-line bg-card">
            <img src={photo.url} alt="" className="aspect-[4/3] w-full object-cover" />
            <span className="flex items-center gap-2 px-2 py-2 text-[12px] font-semibold">
              <input
                type="checkbox"
                checked={Boolean(selected[photo.url])}
                onChange={(event) => setSelected((current) => ({ ...current, [photo.url]: event.target.checked }))}
              />
              Use photo
            </span>
          </label>
        ))}
      </div>
      <WizardFoot backHref="/new">
        <div className="flex gap-2">
          <button type="button" className={appButtonClass("light")} onClick={onBack}>
            Back
          </button>
          <button type="button" className={appButtonClass("dark")} disabled={busy} onClick={() => void confirm()}>
            Use these facts
          </button>
        </div>
      </WizardFoot>
    </WizardShell>
  );
}
