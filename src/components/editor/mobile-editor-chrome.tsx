"use client";

import {
  Clock,
  Ellipsis,
  Eye,
  Grid2x2,
  Home,
  Image as ImageIcon,
  Paperclip,
  Pencil,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AccountButton } from "@/components/app/account-button";
import { useToast } from "@/components/ui/toast";
import { BOOK_FORMATS, type BookFormat } from "@/lib/brochure-formats";
import { FoldIcon } from "@/components/ui/fold-icon";

export function MobileEditorChrome({
  title,
  format,
  preview,
  onPreview,
  onPublish,
  onPrint,
  onShare,
  onSide,
  onGuides,
  onFormat,
  onPhotos,
  onText,
  onAsk,
  photos,
}: {
  title: string;
  format: BookFormat;
  preview: boolean;
  onPreview: (preview: boolean) => void;
  onPublish: () => void;
  onPrint: () => void;
  onShare: () => void;
  onSide: () => void;
  onGuides: () => void;
  onFormat: (format: BookFormat) => void;
  onPhotos: () => void;
  onText: () => void;
  onAsk: (prompt: string) => void;
  photos: { id: string; src: string; name: string }[];
}) {
  const toast = useToast();
  const [more, setMore] = useState(false);
  const [pop, setPop] = useState<"text" | "photos" | "formats" | null>(null);
  const [ask, setAsk] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [hist, setHist] = useState(false);

  return (
    <div className="pointer-events-none absolute inset-0 z-40 min-[769px]:hidden">
      <header className="pointer-events-auto absolute inset-x-0 top-0 flex h-[52px] items-center justify-between bg-[#09090B] px-2.5 text-[#EDEDEF]">
        <Link href="/app/brochures" aria-label="Home" title="Home" className="grid size-9 place-items-center rounded-full">
          <Home aria-hidden size={20} strokeWidth={1.8} />
        </Link>
        <div className="flex items-center gap-2">
          <AccountButton />
          <button type="button" aria-label="More" title="More" className="grid size-9 place-items-center rounded-full border border-white/10 bg-[#17171A]" onClick={() => setMore(true)}>
            <Ellipsis aria-hidden size={18} />
          </button>
          <button type="button" className="h-[34px] rounded-full bg-[#F4F4F5] px-4 text-[14.5px] font-semibold text-[#0A0A0C]" onClick={onPublish}>
            Publish
          </button>
        </div>
      </header>

      <div className="pointer-events-auto absolute bottom-3.5 left-3.5 flex items-center gap-0.5 rounded-full border border-white/10 bg-[#0A0A0C] p-1.5">
        <button
          type="button"
          aria-label="Edit"
          title="Edit"
          aria-pressed={!preview}
          className={`grid size-[42px] place-items-center rounded-full ${preview ? "text-[#E4E4E7]" : "bg-white/15 text-white"}`}
          onClick={() => {
            if (preview) onPreview(false);
            else onText();
          }}
        >
          <Pencil aria-hidden size={18} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Preview"
          title="Preview"
          aria-pressed={preview}
          className={`grid size-[42px] place-items-center rounded-full ${preview ? "bg-white/15 text-white" : "text-[#E4E4E7]"}`}
          onClick={() => {
            if (preview) toast("Already previewing");
            else onPreview(true);
          }}
        >
          <Eye aria-hidden size={18} strokeWidth={1.8} />
        </button>
      </div>

      <div className="pointer-events-auto absolute bottom-3.5 right-3.5 flex items-center gap-0.5 rounded-full border border-white/10 bg-[#0A0A0C] p-1.5">
        <button type="button" aria-label="Text" title="Text" className="grid size-[42px] place-items-center rounded-full text-[19px] font-medium text-[#E4E4E7]" onClick={() => { setPop(pop === "text" ? null : "text"); onText(); }}>
          T
        </button>
        <button type="button" aria-label="Photos" title="Photos" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => { setPop(pop === "photos" ? null : "photos"); onPhotos(); }}>
          <ImageIcon aria-hidden size={18} strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Formats" title="Formats" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setPop(pop === "formats" ? null : "formats")}>
          <Grid2x2 aria-hidden size={18} strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Ask Folio" title="Ask Folio" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setAsk(true)}>
          <Sparkles aria-hidden size={18} strokeWidth={1.8} />
        </button>
      </div>

      {pop ? (
        <div className="pointer-events-auto absolute bottom-[74px] right-3.5 max-h-[calc(100dvh-150px)] w-[min(340px,calc(100vw-28px))] overflow-auto rounded-2xl border border-white/10 bg-[#0A0A0C] p-2 text-[#F4F4F5]">
          {pop === "formats"
            ? BOOK_FORMATS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-2.5 text-left ${format === item.id ? "bg-white/10" : ""}`}
                  onClick={() => {
                    onFormat(item.id);
                    setPop(null);
                  }}
                >
                  <FoldIcon format={item.id} className="h-5 w-8" />
                  {item.label}
                </button>
              ))
            : null}
          {pop === "photos" ? (
            <div className="grid grid-cols-4 gap-1.5 p-1">
              {photos.map((photo) => (
                <img key={photo.id} src={photo.src} alt={photo.name} className="aspect-square rounded-[9px] object-cover" />
              ))}
            </div>
          ) : null}
          {pop === "text" ? <p className="px-2 py-3 text-[14px] text-white/70">Tap a heading on the page to edit it.</p> : null}
        </div>
      ) : null}

      {more ? (
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 rounded-t-[20px] border-t border-white/10 bg-[#0A0A0C] pb-5 text-[#F4F4F5]">
          <div className="mx-auto mt-3 h-1 w-9 rounded bg-[#3A3A40]" />
          <div className="flex items-center justify-between px-5 py-3">
            <b>Brochure</b>
            <button type="button" aria-label="Close" onClick={() => setMore(false)}>
              <X aria-hidden size={18} />
            </button>
          </div>
          {[
            ["Print PDF", onPrint],
            ["Share", onShare],
            ["Outside / Inside", onSide],
            ["Fold guides", onGuides],
          ].map(([label, action]) => (
            <button
              key={String(label)}
              type="button"
              className="flex min-h-11 w-full items-center px-5 text-left text-[15.5px]"
              onClick={() => {
                (action as () => void)();
                setMore(false);
              }}
            >
              {label as string}
            </button>
          ))}
        </div>
      ) : null}

      {ask ? (
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 top-16 flex flex-col rounded-t-[20px] border-t border-white/10 bg-[#0A0A0C] text-[#F4F4F5]" role="dialog" aria-label="Ask Folio">
          <div className="mx-auto mt-3 h-1 w-9 rounded bg-[#3A3A40]" />
          <div className="flex items-center justify-between px-5 py-3">
            <b>Ask Folio</b>
            <div className="flex gap-1">
              <button type="button" aria-label="History" onClick={() => setHist((value) => !value)}>
                <Clock aria-hidden size={18} />
              </button>
              <button type="button" aria-label="Close Ask Folio" onClick={() => setAsk(false)}>
                <X aria-hidden size={18} />
              </button>
            </div>
          </div>
          {hist ? <p className="px-5 text-[13px] text-white/50">No Folio history on this visit.</p> : null}
          <div className="flex-1 overflow-auto px-5 text-[14.5px] text-white/70">Folio previews a local edit. Undo restores the previous pages.</div>
          <div className="flex flex-col px-5 pb-2">
            {["Tighten the headline for luxury buyers", "Switch to Letter Tri-fold for open house", "Summarize the listing highlights"].map((item) => (
              <button key={item} type="button" className="py-2.5 text-left text-[15px] text-white/55" onClick={() => onAsk(item)}>
                {item}
              </button>
            ))}
          </div>
          <form
            className="mx-2 mb-3 flex items-center gap-2 rounded-[14px] border border-white/10 bg-[#0A0A0C] px-3 py-2"
            onSubmit={(event) => {
              event.preventDefault();
              const next = prompt.trim();
              if (!next) return;
              onAsk(next);
              setPrompt("");
            }}
          >
            <input value={prompt} onChange={(event) => setPrompt(event.target.value)} aria-label="Ask Folio" placeholder="What can I do for you" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
            <span className="max-w-[120px] truncate rounded-[9px] bg-[#1C1C1F] px-2 py-1 text-[12px]">{title}</span>
            <button type="button" aria-label="Attach" className="grid size-8 place-items-center text-white/60" onClick={() => toast("Photo attach is not connected yet.")}>
              <Paperclip aria-hidden size={16} />
            </button>
            <button type="submit" aria-label="Send" disabled={!prompt.trim()} className="grid size-8 place-items-center rounded-full bg-[#F4F4F5] text-[#0A0A0C] disabled:opacity-40">
              <Send aria-hidden size={14} />
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
