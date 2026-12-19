"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftFacts } from "@/lib/brochure-draft";
import { cn } from "@/lib/cn";
import { saveDraft, useIntakeDraft } from "./draft-client";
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

export function FactsForm({ persist, draft: initial }: { persist: boolean; draft: BrochureDraft }) {
  const draft = useIntakeDraft(persist, initial);
  return <FactsFormFields key={`${draft.streetAddress}|${draft.price}|${draft.facts.beds}|${draft.facts.baths}`} persist={persist} draft={draft} />;
}

function FactsFormFields({ persist, draft }: { persist: boolean; draft: BrochureDraft }) {
  const router = useRouter();
  const toast = useToast();
  const [streetAddress, setStreetAddress] = useState(draft.streetAddress === "Untitled draft" ? "" : draft.streetAddress);
  const [city, setCity] = useState(draft.city);
  const [price, setPrice] = useState(draft.price);
  const [facts, setFacts] = useState<DraftFacts>(draft.facts);
  const [feature, setFeature] = useState("");
  const [confirm, setConfirm] = useState(draft.rightsConfirmed);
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
      });
      toast(persist ? "Draft saved" : "Kept on this device");
      if (next) router.push(`/new/${draft.id}/photos`);
    } catch {
      toast("The draft was not saved.");
    }
  }

  return (
    <WizardShell step="details" draftId={draft.id} persist={persist} onSave={() => void save()}>
      <StepHeading
        n={3}
        title="Check the facts"
        extra={
          <div className="flex items-center gap-2">
            {missing ? <Pill tone="warn">{missing} missing</Pill> : <Pill tone="ok">Facts entered</Pill>}
            <IntakeHint label="Fact rules">Nothing renders until you confirm. We never guess rooms, prices or places.</IntakeHint>
          </div>
        }
      />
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
                      {blank && field.optional ? <span className="rounded-[5px] bg-warn-soft px-1.5 py-0.5 text-[10px] uppercase text-warn">Missing</span> : null}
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
              Phone
              <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={facts.phone} onChange={(e) => setFacts((c) => ({ ...c, phone: e.target.value }))} />
            </label>
            <label className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              Email
              <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={facts.email} onChange={(e) => setFacts((c) => ({ ...c, email: e.target.value }))} />
            </label>
            <label className="mt-3 flex flex-col gap-1.5 text-[12.5px] font-semibold">
              License #
              <input className="h-[42px] rounded-[10px] border border-warn bg-[#FFFBF2] px-3 font-medium" value={facts.license} placeholder="Optional" onChange={(e) => setFacts((c) => ({ ...c, license: e.target.value }))} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
            I confirm these facts and photo rights
          </label>
        </div>
      </div>
      <WizardFoot backHref="/new">
        <button type="button" className={appButtonClass("dark")} onClick={() => void save(true)}>
          Photos
        </button>
      </WizardFoot>
    </WizardShell>
  );
}
