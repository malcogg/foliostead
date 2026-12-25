"use client";

import { Link2, Paperclip, Sparkles, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { appButtonClass } from "@/components/app/chrome";
import {
  CREATE_INTENT_KEY,
  defaultSections,
  intentKind,
  newBrochureHref,
  readStoredCreateIntent,
  subscribeCreateIntent,
  type CreateIntent,
} from "@/lib/create-intent";
import { cn } from "@/lib/cn";

const pills: { id: keyof CreateIntent["sections"]; label: string }[] = [
  { id: "nearby", label: "Nearby Places" },
  { id: "specs", label: "Specs & Features" },
  { id: "floorPlan", label: "Floor Plan" },
  { id: "walk", label: "3D / 360° Walk" },
];

export function FolioComposer({
  heading = "Ask Folio",
  action = "Create with Folio",
}: {
  heading?: string;
  action?: string;
}) {
  const router = useRouter();
  const stored = useSyncExternalStore(subscribeCreateIntent, readStoredCreateIntent, () => null);
  const [draft, setDraft] = useState<CreateIntent | null>(null);
  const text = draft?.text ?? stored?.text ?? "";
  const files = draft?.fileNames ?? stored?.fileNames ?? [];
  const sections = draft?.sections ?? stored?.sections ?? defaultSections;

  function persist(nextText = text, nextFiles = files, nextSections = sections) {
    const intent: CreateIntent = {
      text: nextText,
      kind: intentKind(nextText, nextFiles.length),
      fileNames: nextFiles,
      sections: nextSections,
    };
    sessionStorage.setItem(CREATE_INTENT_KEY, JSON.stringify(intent));
    setDraft(intent);
    return intent;
  }

  function go() {
    const intent = persist();
    router.push(newBrochureHref(intent));
  }

  return (
    <section
      className="rounded-card border border-line bg-card p-4"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const names = [...event.dataTransfer.files].map((file) => file.name).slice(0, 24);
        persist(text, names, sections);
      }}
    >
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <Sparkles aria-hidden size={15} className="text-accent" />
        {heading}
      </div>
      <textarea
        value={text}
        onChange={(event) => persist(event.target.value, files, sections)}
        placeholder="Paste a listing URL, drop photos, or tell Folio what you're showcasing…"
        aria-label="Ask Folio"
        rows={2}
        className="mt-3 w-full resize-none rounded-[12px] border border-line-strong bg-white px-3 py-2 text-[14.5px] font-medium outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      {files.length ? <p className="mt-2 text-[12.5px] text-muted">{files.join(" · ")}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 text-[12.5px] font-semibold">
          <Paperclip aria-hidden size={14} />
          Attach
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            multiple
            hidden
            onChange={(event) => {
              const names = [...(event.target.files ?? [])].map((file) => file.name).slice(0, 24);
              persist(text, names, sections);
            }}
          />
        </label>
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 text-[12.5px] font-semibold"
          onClick={() => persist("https://", files, sections)}
        >
          <Link2 aria-hidden size={14} />
          Paste URL
        </button>
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 text-[12.5px] font-semibold"
          onClick={() => persist(text, files.length ? files : ["preview-drop"], sections)}
        >
          <Upload aria-hidden size={14} />
          Preview photo drop
        </button>
        <span className="inline-flex h-8 items-center rounded-full border border-dashed border-line-strong px-3 text-[12.5px] text-muted">Flipbook · Editorial</span>
        <span className="flex-1" />
        <button type="button" className={appButtonClass("accent", "sm")} onClick={go}>
          {action} →
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">Include</span>
        {pills.map((pill) => {
          const on = sections[pill.id];
          return (
            <button
              key={pill.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                const next = { ...sections, [pill.id]: !on };
                persist(text, files, next);
              }}
              className={cn(
                "inline-flex h-7 items-center rounded-full px-2.5 text-[12px] font-semibold",
                on ? "border border-ink bg-white text-ink" : "border border-line bg-paper-2 text-ink-soft",
              )}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
