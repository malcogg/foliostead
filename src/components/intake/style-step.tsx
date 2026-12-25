"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { FormatPicker } from "@/components/editor/format-picker";
import { Pill } from "@/components/ui/pill";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftStyle } from "@/lib/brochure-draft";
import { cn } from "@/lib/cn";
import { generateDraftPages, saveDraft, useIntakeDraft } from "./draft-client";
import { StepHeading, WizardFoot, WizardShell } from "./wizard-shell";

const layouts: { id: DraftStyle["layout"]; label: string }[] = [
  { id: "portrait", label: "Portrait" },
  { id: "wide", label: "Wide story" },
  { id: "cinematic", label: "Cinematic" },
];

const toggles: { id: Exclude<keyof DraftStyle, "layout" | "format" | "design">; label: string }[] = [
  { id: "theater", label: "Theater mode" },
  { id: "links", label: "Interactive links" },
  { id: "wide", label: "Wide format" },
  { id: "chapters", label: "Story chapters" },
  { id: "readingLight", label: "Reading light" },
  { id: "dragTurn", label: "Drag-to-turn" },
  { id: "photoMotion", label: "Photo motion" },
  { id: "matchingPdf", label: "Matching PDF" },
];

export function StyleStep({ persist, draft: initial }: { persist: boolean; draft: BrochureDraft }) {
  const draft = useIntakeDraft(persist, initial);
  return <StyleFields key={draft.style.layout} persist={persist} draft={draft} />;
}

function StyleFields({ persist, draft }: { persist: boolean; draft: BrochureDraft }) {
  const router = useRouter();
  const toast = useToast();
  const [style, setStyle] = useState<DraftStyle>(draft.style);
  const [preflight, setPreflight] = useState("");

  async function save(next = false) {
    try {
      await saveDraft(persist, draft, { style });
      if (next) {
        const generated = await generateDraftPages(persist, draft.id);
        if (!generated.ok) {
          setPreflight(generated.message);
          toast(generated.message);
          return;
        }
        setPreflight("");
      }
      toast(persist ? "Draft saved" : "Kept on this device");
      if (next) router.push(`/app/brochures/${draft.id}/edit`);
    } catch {
      toast("The draft was not saved.");
    }
  }

  return (
    <WizardShell step="style" draftId={draft.id} persist={persist} onSave={() => void save()}>
      <StepHeading n={3} title="Format & Style" extra={<Pill tone="ok">All included, Free too</Pill>} />
      {preflight ? <p className="mt-3 text-[13px] text-warn">{preflight}</p> : null}
      <div className="mt-6 rounded-card border border-line bg-card p-5">
        <FormatPicker
          format={style.format}
          design={style.design}
          onFormat={(format) => {
            if (style.format === format) toast("This format is selected");
            else setStyle((current) => ({ ...current, format }));
          }}
          onDesign={(design) => {
            if (style.design === design) toast("This design is selected");
            else setStyle((current) => ({ ...current, design }));
          }}
        />
        <h3 className="mt-6 font-serif text-[19px] font-[450]">Layout</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {layouts.map((layout) => (
            <button
              key={layout.id}
              type="button"
              onClick={() => {
                if (style.layout === layout.id) toast("This layout is selected");
                else setStyle((current) => ({ ...current, layout: layout.id }));
              }}
              className={cn(
                "h-10 rounded-full border px-4 text-[14px] font-semibold",
                style.layout === layout.id ? "border-ink bg-ink text-white" : "border-line-strong bg-white",
              )}
            >
              {layout.label}
            </button>
          ))}
        </div>
        <h3 className="mt-6 font-serif text-[19px] font-[450]">Presentation</h3>
        <div className="mt-3 grid gap-3 min-[761px]:grid-cols-2">
          {toggles.map((toggle) => (
            <Switch
              key={toggle.id}
              label={toggle.label}
              checked={style[toggle.id]}
              onCheckedChange={(checked) => setStyle((current) => ({ ...current, [toggle.id]: checked }))}
            />
          ))}
        </div>
      </div>
      <WizardFoot backHref={`/new/${draft.id}/details`}>
        <button type="button" className={appButtonClass("dark")} onClick={() => void save(true)}>
          Open in Editor
        </button>
      </WizardFoot>
    </WizardShell>
  );
}
