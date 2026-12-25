"use client";

import {
  AlignCenter,
  AlignLeft,
  BarChart3,
  Bold,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crop,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Italic,
  LayoutGrid,
  Link2,
  Minus,
  Monitor,
  Palette,
  Plus,
  Redo2,
  Send,
  Settings,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  Box,
  Star,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { IconButton } from "@/components/ui/icon-button";
import { Pill } from "@/components/ui/pill";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import type { BrochureDraft, DraftPatch } from "@/lib/brochure-draft";
import { formatCredits } from "@/lib/credits";
import {
  addPageAtomic,
  allowedPhotoSrc,
  applyLayoutAtomic,
  deletePageAtomic,
  duplicatePageAtomic,
  emptySlot,
  editorFlipbookPair,
  hidePageAtomic,
  layoutChoices,
  MAX_PAGES,
  planPhotoSrc,
  reorderPageAtomic,
  samplePhotoChoices,
  spreadPartnerIndex,
  type EditorPage,
  type SlotColor,
  type TextSlot,
} from "@/lib/editor-pages";
import { FLAGSHIP_PAGE_CSS } from "@/lib/flagship-css";
import { uploadBrochurePhoto } from "@/lib/photo-upload-client";
import { FormatPicker } from "./format-picker";
import { FormatBar } from "./format-bar";
import { PageCanvas } from "./page-canvas";
import { ShareModal } from "./share-modal";
import { PhotoLibrary } from "./photo-library";
import { PremiumToggles } from "./premium-toggles";
import { AskFolioPanel } from "./ask-folio-panel";
import { AccountButton } from "@/components/app/account-button";
import { sharePageUrl } from "@/lib/brochure-og";
import { mockFolioBrochurePatch } from "@/lib/folio-mock";

type History = { pages: EditorPage[]; brand: BrochureDraft["brand"]; style: BrochureDraft["style"]; status: BrochureDraft["status"] };

function clonePages(pages: EditorPage[]) {
  return JSON.parse(JSON.stringify(pages)) as EditorPage[];
}

function setPath(page: EditorPage, path: string, slot: TextSlot): EditorPage {
  const next = clonePages([page])[0];
  if (path === "headerLeft" || path === "headerMid" || path === "headerRight" || path === "kicker" || path === "heading") {
    next[path] = slot;
    return next;
  }
  if (path === "price") {
    next.price = slot;
    return next;
  }
  const listHeading = path.match(/^lists\.(\d+)\.heading$/);
  if (listHeading && next.lists?.[Number(listHeading[1])]) {
    next.lists[Number(listHeading[1])]!.heading = slot;
    return next;
  }
  const listItem = path.match(/^lists\.(\d+)\.items\.(\d+)$/);
  if (listItem && next.lists?.[Number(listItem[1])]?.items[Number(listItem[2])]) {
    next.lists[Number(listItem[1])]!.items[Number(listItem[2])] = slot;
    return next;
  }
  const body = path.match(/^body\.(\d+)$/);
  if (body) {
    next.body[Number(body[1])] = slot;
    return next;
  }
  const caption = path.match(/^photos\.(\d+)\.caption$/);
  if (caption) {
    next.photos[Number(caption[1])].caption = slot;
    return next;
  }
  const stat = path.match(/^stats\.(\d+)\.(value|label)$/);
  if (stat) {
    next.stats[Number(stat[1])][stat[2] as "value" | "label"] = slot;
    return next;
  }
  return next;
}

function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px)");
    const apply = () => setPhone(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return phone;
}

export function BrochureEditor({ persist, draft: initial }: { persist: boolean; draft: BrochureDraft }) {
  const toast = useToast();
  const phoneUi = usePhone();
  const canvasRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [pages, setPages] = useState(initial.pages);
  const [index, setIndex] = useState(initial.id === "local" ? 3 : 0);
  const [spreadView, setSpreadView] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(true);
  const [place, setPlace] = useState({ scale: 1, left: 0, top: 18 });
  const [phoneView, setPhoneView] = useState(false);
  const [saved, setSaved] = useState(persist ? "Saved" : "Sample");
  const [past, setPast] = useState<History[]>([]);
  const [future, setFuture] = useState<History[]>([]);
  const [format, setFormat] = useState<{ kind: string; node: HTMLElement } | null>(null);
  const [colorsOpen, setColorsOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const [swapOpen, setSwapOpen] = useState(false);
  const [cropping, setCropping] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [bookStyleOpen, setBookStyleOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [inspector, setInspector] = useState<"style" | "photos" | "premium" | null>(null);
  const [folioOpen, setFolioOpen] = useState(false);
  const [folioUndo, setFolioUndo] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(
    initial.flipSlug ? sharePageUrl(initial.flipSlug) : null,
  );
  const liveUrl = publishedUrl ?? (draft.flipSlug ? sharePageUrl(draft.flipSlug) : null);
  const page = pages[index] ?? pages[0];
  const flipbook = draft.style.format === "flipbook" && spreadView && !phoneUi && !phoneView;
  const pair = editorFlipbookPair(pages, index);
  const leftIndex = flipbook ? pair.left : index;
  const rightIndex = flipbook ? pair.right : null;
  const stageWidth = rightIndex != null ? 1632 : 816;
  const rewriteLabel = `Rewrite · ${formatCredits(3).label}`;

  const snapshot = useCallback(
    (): History => ({
      pages: clonePages(pages),
      brand: { ...draft.brand, colors: { ...draft.brand.colors } },
      style: { ...draft.style },
      status: draft.status,
    }),
    [draft.brand, draft.status, draft.style, pages],
  );

  const remember = useCallback(() => {
    setPast((rows) => [...rows.slice(-29), snapshot()]);
    setFuture([]);
  }, [snapshot]);

  const persistNow = useCallback(
    async (patch: DraftPatch) => {
      if (!persist) {
        setSaved("Sample");
        return true;
      }
      setSaved("Saving");
      try {
        const response = await fetch(`/api/brochures/${draft.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(patch),
        });
        const body = (await response.json()) as { ok?: boolean; draft?: BrochureDraft };
        if (!response.ok || !body.draft) throw new Error("not_saved");
        setDraft(body.draft);
        setSaved("Saved");
        return true;
      } catch {
        setSaved("Not saved");
        toast("The brochure was not saved.");
        return false;
      }
    },
    [draft.id, persist, toast],
  );

  const commitPages = useCallback(
    (next: EditorPage[], save = true) => {
      setPages(next);
      if (save) void persistNow({ pages: next, brand: draft.brand, style: draft.style, status: draft.status });
    },
    [draft.brand, draft.status, draft.style, persistNow],
  );

  useLayoutEffect(() => {
    const stage = canvasRef.current;
    if (!stage) return;
    const apply = () => {
      const box = stage.getBoundingClientRect();
      const width = stageWidth;
      const height = 1056;
      const frame = phoneView ? Math.min(390, box.width - 48) : box.width - 64;
      const fitted = Math.min(frame / width, (box.height - 120) / height, 1);
      const next = fit ? Math.max(0.2, fitted) : zoom;
      setPlace({
        scale: next,
        left: Math.round((box.width - width * next) / 2),
        top: Math.round(Math.max(18, (box.height - 70 - height * next) / 2)),
      });
      setReady(true);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [fit, phoneView, stageWidth, zoom]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      }
      if (event.key === "Escape") {
        setFormat(null);
        setPhotoIndex(null);
        setLayoutOpen(false);
        setBookStyleOpen(false);
        setStatusOpen(false);
        setCropping(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function undo() {
    const prev = past[past.length - 1];
    if (!prev) {
      toast("Nothing to undo");
      return;
    }
    setFuture((rows) => [snapshot(), ...rows]);
    setPast((rows) => rows.slice(0, -1));
    setPages(prev.pages);
    setDraft((current) => ({ ...current, brand: prev.brand, style: prev.style, status: prev.status }));
  }

  function redo() {
    const next = future[0];
    if (!next) {
      toast("Nothing to redo");
      return;
    }
    setPast((rows) => [...rows, snapshot()]);
    setFuture((rows) => rows.slice(1));
    setPages(next.pages);
    setDraft((current) => ({ ...current, brand: next.brand, style: next.style, status: next.status }));
  }

  function updatePage(mutator: (current: EditorPage) => EditorPage) {
    remember();
    const next = pages.map((item, i) => (i === index ? mutator(item) : item));
    commitPages(next);
  }

  function onSlot(path: string, slot: TextSlot, pageIndex = index) {
    const next = pages.map((item, i) => (i === pageIndex ? setPath(item, path, slot) : item));
    setPages(next);
    setSaved(persist ? "Unsaved" : "Sample");
  }

  function saveDraft() {
    void persistNow({ pages, brand: draft.brand, style: draft.style, status: draft.status });
    if (!persist) toast("Sign in to keep this brochure on your account.");
  }

  async function rebuildPages() {
    if (!persist) {
      toast("Rebuild is not connected yet.");
      return;
    }
    try {
      const response = await fetch(`/api/brochures/${draft.id}/rebuild`, { method: "POST" });
      const body = (await response.json()) as {
        ok?: boolean;
        draft?: BrochureDraft;
        errors?: { message: string }[];
      };
      if (response.status === 503) {
        toast("Rebuild is not connected yet.");
        return;
      }
      if (!response.ok || !body.ok || !body.draft) {
        toast(body.errors?.map((error) => error.message).join(" ") || "The pages were not rebuilt.");
        return;
      }
      remember();
      setDraft(body.draft);
      setPages(body.draft.pages);
      setIndex(0);
      toast("Pages rebuilt from the listing.");
    } catch {
      toast("The pages were not rebuilt.");
    }
  }

  async function publishBook() {
    if (!persist) {
      toast("Publish is not connected yet.");
      return;
    }
    try {
      const saved = await persistNow({
        pages,
        brand: draft.brand,
        style: draft.style,
        status: draft.status === "live" ? "live" : draft.status,
      });
      if (!saved) return;
      const response = await fetch(`/api/brochures/${draft.id}/publish`, { method: "POST" });
      const body = (await response.json()) as {
        ok?: boolean;
        url?: string;
        draft?: BrochureDraft;
        errors?: { message: string }[];
      };
      if (response.status === 503) {
        toast("Publish is not connected yet.");
        return;
      }
      if (!response.ok || !body.ok || !body.url || !body.draft) {
        toast(body.errors?.map((error) => error.message).join(" ") || "The brochure was not published.");
        return;
      }
      setDraft(body.draft);
      setPublishedUrl(body.url);
      setShareOpen(true);
    } catch {
      toast("The brochure was not published.");
    }
  }

  function applyFormat( partial: Partial<TextSlot>) {
    if (!format) return;
    remember();
    const kind = format.kind;
    updateFormatted(kind, partial);
  }

  function updateFormatted(kind: string, partial: Partial<TextSlot>) {
    const current = pages[index];
    const apply = (slot: TextSlot) => ({ ...slot, ...partial });
    let next = current;
    if (kind === "Header") {
      next = { ...current, headerLeft: apply(current.headerLeft), headerMid: apply(current.headerMid), headerRight: apply(current.headerRight) };
    } else if (kind === "Kicker") next = { ...current, kicker: apply(current.kicker) };
    else if (kind === "Heading") next = { ...current, heading: apply(current.heading) };
    else if (kind === "Body") next = { ...current, body: current.body.map(apply) };
    else if (kind === "Caption") next = { ...current, photos: current.photos.map((photo) => ({ ...photo, caption: apply(photo.caption) })) };
    else if (kind === "Stat") next = { ...current, stats: current.stats.map((stat) => ({ ...stat, value: apply(stat.value) })) };
    else if (kind === "Label") next = { ...current, stats: current.stats.map((stat) => ({ ...stat, label: apply(stat.label) })) };
    commitPages(pages.map((item, i) => (i === index ? next : item)));
  }

  const intake = persist ? draft.id : "local";
  const choices = useMemo(() => {
    if (persist) {
      return draft.photos
        .filter((photo) => photo.src)
        .map((photo) => ({ id: photo.id, name: photo.name, src: photo.src! }));
    }
    return samplePhotoChoices();
  }, [draft.photos, persist]);

  async function replaceUploadedPhoto(file: File | undefined) {
    if (!file || photoIndex == null || !page) return;
    if (!persist) {
      toast("Photo upload is not connected yet.");
      return;
    }
    try {
      const { response, payload } = await uploadBrochurePhoto(draft.id, file, page.headerMid.text || "Arrival");
      if (response.status === 503) {
        toast("Photo upload is not connected yet.");
        return;
      }
      const src = payload.photo?.src;
      if (!response.ok || !src || !allowedPhotoSrc(src) || !payload.photo) {
        toast("The photo was not saved.");
        return;
      }
      remember();
      const next = pages.map((item, i) =>
        i === index
          ? {
              ...item,
              photos: item.photos.map((photo, p) =>
                p === photoIndex ? { ...photo, photoId: payload.photo!.id, src, caption: emptySlot(payload.photo!.name) } : photo,
              ),
            }
          : item,
      );
      setDraft((current) => ({ ...current, photos: payload.draft?.photos ?? current.photos }));
      commitPages(next);
      setPhotoIndex(null);
    } catch {
      toast("The photo was not saved.");
    } finally {
      if (uploadRef.current) uploadRef.current.value = "";
    }
  }

  if (!page) return null;

  const activeSlot =
    format?.kind === "Kicker"
      ? page.kicker
      : format?.kind === "Heading"
        ? page.heading
        : format?.kind === "Body"
          ? (page.body[0] ?? emptySlot())
          : format?.kind === "Caption"
            ? (page.photos[0]?.caption ?? emptySlot())
            : format?.kind === "Stat"
              ? (page.stats[0]?.value ?? emptySlot())
              : format?.kind === "Label"
                ? (page.stats[0]?.label ?? emptySlot())
                : page.headerLeft;

  const formatBar = format ? (
    <div
      role="toolbar"
      aria-label="Text format"
      className="fixed z-[95] flex items-center gap-0.5 rounded-[10px] bg-ink p-1 text-white shadow-[0_12px_30px_rgba(0,0,0,0.3)] max-[760px]:inset-x-3 max-[760px]:bottom-[max(12px,env(safe-area-inset-bottom))] max-[760px]:top-auto"
      style={
        phoneUi
          ? undefined
          : { top: Math.max(12, format.node.getBoundingClientRect().top - 48), left: Math.max(12, format.node.getBoundingClientRect().left) }
      }
    >
      <IconButton label="Bold (⌘B)" className="text-white hover:bg-white/15 hover:text-white" onClick={() => applyFormat({ bold: !activeSlot.bold })}>
        <Bold aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <IconButton label="Italic (⌘I)" className="text-white hover:bg-white/15 hover:text-white" onClick={() => applyFormat({ italic: !activeSlot.italic })}>
        <Italic aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <i className="mx-1 h-5 w-px bg-white/20" />
      <IconButton label="Smaller" className="text-white hover:bg-white/15 hover:text-white" onClick={() => applyFormat({ size: Math.max(-2, activeSlot.size - 1) })}>
        <Minus aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <span className="min-w-[52px] px-1 text-center text-[11px] font-semibold">{format.kind}</span>
      <IconButton label="Bigger" className="text-white hover:bg-white/15 hover:text-white" onClick={() => applyFormat({ size: Math.min(2, activeSlot.size + 1) })}>
        <Plus aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <i className="mx-1 h-5 w-px bg-white/20" />
      <IconButton label="Align left" className="text-white hover:bg-white/15 hover:text-white" onClick={() => applyFormat({ align: "left" })}>
        <AlignLeft aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <IconButton label="Align center" className="text-white hover:bg-white/15 hover:text-white" onClick={() => applyFormat({ align: "center" })}>
        <AlignCenter aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <IconButton label="Text color" className="text-white hover:bg-white/15 hover:text-white" onClick={() => setColorsOpen((open) => !open)}>
        <span className="block size-3.5 rounded-full border-2 border-white bg-navy" />
      </IconButton>
      <IconButton label="Link" className="text-white hover:bg-white/15 hover:text-white" onClick={() => toast("Links are not connected yet.")}>
        <Link2 aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <i className="mx-1 h-5 w-px bg-white/20" />
      <IconButton label={rewriteLabel} className="text-white hover:bg-white/15 hover:text-white" onClick={() => toast("Rewrite is not connected yet.")}>
        <Sparkles aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      {colorsOpen ? (
        <div className="absolute right-11 top-[calc(100%+6px)] flex gap-1.5 rounded-[9px] bg-ink p-1.5">
          {(["ink", "accent", "muted", "orange"] as SlotColor[]).map((color) => (
            <button
              key={color}
              type="button"
              aria-label={color}
              className="size-[22px] rounded-full border-2 border-white"
              style={{ background: color === "ink" ? draft.brand.colors.ink : color === "accent" ? draft.brand.colors.accent : color === "muted" ? draft.brand.colors.muted : "#FF5A1F" }}
              onClick={() => applyFormat({ color })}
            />
          ))}
        </div>
      ) : null}
    </div>
  ) : null;

  const photoTools = (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-0.5">
        <IconButton label="Swap photo" onClick={() => setSwapOpen(true)}>
          <Copy aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
        <IconButton
          label="Crop / reposition"
          onClick={() => {
            setCropping(true);
            setPhotoIndex(photoIndex);
            toast("Drag to reposition");
          }}
        >
          <Crop aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
        <IconButton
          label="Upload new"
          onClick={() => {
            if (!persist) {
              toast("Photo upload is not connected yet.");
              return;
            }
            uploadRef.current?.click();
          }}
        >
          <Upload aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
        <IconButton
          label="Show / hide caption"
          onClick={() => {
            if (photoIndex == null) return;
            updatePage((current) => ({
              ...current,
              photos: current.photos.map((photo, i) => (i === photoIndex ? { ...photo, showCaption: !photo.showCaption } : photo)),
            }));
          }}
        >
          <Type aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
        <IconButton
          label="Remove"
          onClick={() => {
            if (photoIndex == null) return;
            updatePage((current) => ({
              ...current,
              photos: current.photos.map((photo, i) =>
                i === photoIndex ? { ...photo, src: "", photoId: "", caption: emptySlot("") } : photo,
              ),
            }));
            setPhotoIndex(null);
          }}
        >
          <Trash2 aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
      </div>
      {swapOpen ? (
        <div className="grid max-h-[210px] grid-cols-4 gap-1.5 overflow-auto p-0.5">
          {choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              aria-label={`Use ${choice.name}`}
              title={choice.name}
              className="h-11 overflow-hidden rounded-md"
              onClick={() => {
                if (photoIndex == null) return;
                updatePage((current) => ({
                  ...current,
                  photos: current.photos.map((photo, i) =>
                    i === photoIndex
                      ? { ...photo, photoId: choice.id, src: persist ? "" : choice.src, caption: emptySlot(choice.name) }
                      : photo,
                  ),
                }));
                setSwapOpen(false);
                setPhotoIndex(null);
              }}
            >
              <img src={choice.src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

  const layoutTools = (
    <div className="flex items-center gap-1 rounded-full border border-white/70 bg-white/70 px-1.5 py-1 shadow-[0_10px_30px_-16px_rgba(12,13,15,0.35)] backdrop-blur-xl">
      {layoutChoices(page, pages, index).map(({ id: layout, label }) => (
        <button
          key={layout}
          type="button"
          aria-label={label}
          title={label}
          className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${page.layout === layout ? "bg-ink text-white" : "text-ink-soft hover:bg-white"}`}
          onClick={() => {
            if (layout === "plan") {
              const src = planPhotoSrc(draft.photos);
              if (!src) {
                toast("Upload a floor plan file before using this layout.");
                return;
              }
            }
            remember();
            const photos =
              layout === "plan"
                ? [
                    {
                      photoId: page.photos[0]?.photoId || "plan",
                      src: planPhotoSrc(draft.photos),
                      caption: emptySlot("Floor plan"),
                      showCaption: true,
                      cropX: 50,
                      cropY: 50,
                      cropZoom: 1,
                    },
                  ]
                : page.photos;
            const next = applyLayoutAtomic(pages, index, layout, photos);
            if (next === pages && layout === "spread") {
              toast("A spread needs a facing page and a photo.");
              return;
            }
            commitPages(next);
            setLayoutOpen(false);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );

  const bookStyleTools = (
    <FormatPicker
      format={draft.style.format}
      design={draft.style.design}
      onFormat={(format) => {
        remember();
        const style = { ...draft.style, format };
        setDraft((current) => ({ ...current, style }));
        void persistNow({ pages, brand: draft.brand, style, status: draft.status });
      }}
      onDesign={(design) => {
        remember();
        const style = { ...draft.style, design };
        setDraft((current) => ({ ...current, style }));
        void persistNow({ pages, brand: draft.brand, style, status: draft.status });
      }}
    />
  );

  const statusTools = (
    <div className="flex flex-col gap-0.5">
      <div className="px-1.5 py-1 text-[11px] text-muted">Status</div>
      {(
        [
          ["live", "Live"],
          ["draft", "Draft"],
          ["archived", "Archived"],
        ] as const
      ).map(([status, label]) => (
        <button
          key={status}
          type="button"
          className={`rounded-lg px-2 py-2 text-left text-[13px] ${draft.status === status ? "bg-paper-2 font-bold" : ""}`}
          onClick={() => {
            setStatusOpen(false);
            if (status === "live") {
              void publishBook();
              return;
            }
            remember();
            setDraft((current) => ({ ...current, status }));
            void persistNow({ status, pages, brand: draft.brand, style: draft.style });
            if (!persist) toast("Sample status stays on this visit.");
          }}
        >
          {label}
        </button>
      ))}
      <button type="button" className="rounded-lg px-2 py-2 text-left text-[13px]" onClick={() => toast("Under contract is not connected yet.")}>
        Under contract
      </button>
      <button type="button" className="rounded-lg px-2 py-2 text-left text-[13px]" onClick={() => toast("Sold is not connected yet.")}>
        Sold
      </button>
    </div>
  );

  return (
    <div
      data-app-ready={ready ? "true" : undefined}
      className="flex h-[calc(100dvh-54px)] min-h-0 flex-1 flex-col overflow-hidden bg-[#0D0D0F] min-[761px]:h-dvh"
    >
      <input
        ref={uploadRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => void replaceUploadedPhoto(event.target.files?.[0])}
      />
      <div className="flex h-[54px] shrink-0 items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-[#141518] px-3 text-white">
        <Link href="/app/brochures" aria-label="Back to brochures" title="Back to brochures" className="inline-grid size-[34px] place-items-center rounded-control text-white/80 hover:bg-white/10">
          <ChevronLeft aria-hidden size={18} strokeWidth={1.8} />
        </Link>
        <div className="ml-1 flex items-center gap-2.5 whitespace-nowrap">
          <b className="max-w-[180px] truncate text-[14px]">{draft.streetAddress || "Untitled draft"}</b>
          <Pill tone={draft.status === "live" ? "ok" : "neutral"}>{draft.status === "live" ? "Live" : draft.status === "archived" ? "Archived" : "Draft"}</Pill>
          <button type="button" className="inline-flex items-center gap-1 text-[12px] text-white/70" onClick={saveDraft}>
            <Check aria-hidden size={13} strokeWidth={1.8} /> {saved}
          </button>
        </div>
        <FormatBar
          format={draft.style.format}
          single={!spreadView || draft.style.format !== "flipbook"}
          phoneView={phoneView}
          onFormat={(format) => {
            remember();
            const style = { ...draft.style, format };
            setDraft((current) => ({ ...current, style }));
            void persistNow({ pages, brand: draft.brand, style, status: draft.status });
          }}
          onSingle={(single) => {
            const nextSpread = !single;
            if (spreadView === nextSpread) toast(single ? "Already on a single page" : "Already on the flipbook");
            setSpreadView(nextSpread);
          }}
          onPhoneView={(phone) => {
            if (phoneView === phone) toast(phone ? "Already on the phone view" : "Already on the desktop page");
            setPhoneView(phone);
          }}
        />
        <span className="flex-1" />
        <div className="flex items-center gap-0.5 border-l border-white/10 px-1.5">
          <IconButton label="Undo (⌘Z)" className="text-white/80 hover:bg-white/10 hover:text-white" onClick={undo}>
            <Undo2 aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <IconButton label="Redo (⇧⌘Z)" className="text-white/80 hover:bg-white/10 hover:text-white" onClick={redo}>
            <Redo2 aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
        </div>
        <div className="flex items-center gap-0.5 border-l border-line px-1.5">
          <IconButton
            label="Zoom out"
            onClick={() => {
              setFit(false);
              setZoom((value) => Math.max(0.2, value - 0.1));
            }}
          >
            <Minus aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <button
            type="button"
            aria-label="Fit to screen"
            title="Fit to screen"
            className="h-[30px] w-[46px] rounded-[7px] text-[12px] font-semibold hover:bg-paper-2"
            onClick={() => {
              if (fit) toast("Already fit");
              setFit(true);
            }}
          >
            Fit
          </button>
          <IconButton
            label="Zoom in"
            onClick={() => {
              setFit(false);
              setZoom((value) => Math.min(1.4, value + 0.1));
            }}
          >
            <Plus aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
        </div>
        <div className="flex items-center gap-0.5 border-l border-line px-1.5" role="tablist">
          <IconButton
            label="Desktop page"
            className="text-white/80 hover:bg-white/10 hover:text-white"
            pressed={!phoneView}
            onClick={() => {
              if (!phoneView) toast("Already on the desktop page");
              setPhoneView(false);
            }}
          >
            <Monitor aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <IconButton
            label="Phone view"
            className="text-white/80 hover:bg-white/10 hover:text-white"
            pressed={phoneView}
            onClick={() => {
              if (phoneView) toast("Already on the phone view");
              setPhoneView(true);
            }}
          >
            <Smartphone aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
        </div>
        <span className="flex-1" />
        <IconButton label="Preview flipbook" className="text-white/80 hover:bg-white/10 hover:text-white" onClick={() => toast("Preview is not connected yet.")}>
          <Eye aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
        <IconButton label="Share · link, QR, embed" className="text-white/80 hover:bg-white/10 hover:text-white" onClick={() => setShareOpen(true)}>
          <Share2 aria-hidden size={18} strokeWidth={1.8} />
        </IconButton>
        <button type="button" className={appButtonClass("light", "sm")} onClick={() => void rebuildPages()}>
          Rebuild pages from listing
        </button>
        <button type="button" className={appButtonClass("accent", "sm")} onClick={() => void publishBook()}>
          <Send aria-hidden size={14} strokeWidth={1.8} /> Publish
        </button>
        <AccountButton />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-[104px_1fr_54px] overflow-hidden max-[760px]:grid-cols-[72px_1fr_44px]">
        <div className="flex min-h-0 flex-col items-center gap-2 overflow-y-auto border-r border-line bg-white px-2.5 py-2.5 pb-5">
          <div className="self-start text-[10px] font-bold uppercase tracking-[0.1em] text-muted">Pages</div>
          {pages.map((item, i) => (
            <button
              key={item.id}
              type="button"
              title={`Page ${i + 1}`}
              aria-label={`Page ${i + 1}`}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${i === index ? "text-ink" : "text-muted"} ${item.hidden ? "opacity-30" : ""}`}
              onClick={() => {
                if (i === index) toast("Already on this page");
                setIndex(i);
                setPhotoIndex(null);
                setFormat(null);
              }}
            >
              <span className={`block w-20 overflow-hidden rounded border-2 max-[760px]:w-14 ${i === index ? "border-accent" : "border-transparent"} bg-paper-2`}>
                {item.photos[0]?.src ? <img src={item.photos[0].src} alt="" className="aspect-[816/1056] w-full object-cover" /> : <span className="block aspect-[816/1056] w-full" />}
              </span>
              <span>{i + 1}</span>
            </button>
          ))}
          <button
            type="button"
            aria-label="Add page"
            title="Add page"
            className="grid h-[38px] w-20 place-items-center rounded-md border-[1.5px] border-dashed border-line-strong text-muted hover:border-ink hover:text-ink max-[760px]:w-14"
            onClick={() => {
              if (pages.length >= MAX_PAGES) {
                toast("This book is at the page limit.");
                return;
              }
              remember();
              const source = clonePages([page])[0]!;
              const added: EditorPage = {
                ...source,
                id: `p-${Date.now().toString(36)}`,
                heading: emptySlot("New page"),
                layout: source.layout === "spread" || source.layout === "cover" || source.layout === "back" ? "essay" : source.layout,
                spreadSide: undefined,
                spreadId: undefined,
              };
              const next = addPageAtomic(pages, index, added);
              commitPages(next);
              setIndex(Math.min(next.length - 1, (spreadPartnerIndex(pages, index) ?? index) + 1));
            }}
          >
            <Plus aria-hidden size={16} strokeWidth={1.8} />
          </button>
        </div>

        <div ref={canvasRef} className="relative min-h-0 overflow-hidden rounded-[18px] bg-[#E8E5DE]">
          <style>{FLAGSHIP_PAGE_CSS}</style>
          <div
            className={`absolute origin-top-left ${phoneView ? "rounded-[12px]" : ""}`}
            style={{
              transform: `scale(${place.scale})`,
              left: place.left,
              top: place.top,
              perspective: flipbook ? 2600 : undefined,
            }}
          >
            <div
              className="flex"
              style={{
                width: stageWidth,
                height: 1056,
                boxShadow: "0 30px 70px -20px rgba(12,13,15,0.35)",
                transformStyle: "preserve-3d",
              }}
            >
              {[leftIndex, rightIndex].filter((value): value is number => value != null).map((pageIndex) => {
                const item = pages[pageIndex];
                if (!item) return null;
                return (
                  <div
                    key={item.id}
                    className="relative"
                    style={{
                      width: 816,
                      height: 1056,
                      boxShadow:
                        rightIndex != null
                          ? pageIndex === leftIndex
                            ? "inset -28px 0 28px -24px rgba(22,18,14,.075)"
                            : "inset 28px 0 28px -24px rgba(22,18,14,.075)"
                          : undefined,
                    }}
                    onMouseDown={() => setIndex(pageIndex)}
                  >
                    <PageCanvas
                      page={item}
                      pageNumber={pageIndex + 1}
                      pageCount={pages.length}
                      brand={draft.brand.colors}
                      design={draft.style.design}
                      phone={phoneView || phoneUi}
                      sample={!persist}
                      active={pageIndex === index}
                      selectedPhoto={pageIndex === index ? photoIndex : null}
                      cropping={cropping && pageIndex === index}
                      draft={draft}
                      onSlot={(path, slot) => onSlot(path, slot, pageIndex)}
                      onSelect={(kind, node) => {
                        setIndex(pageIndex);
                        setFormat({ kind, node });
                      }}
                      onPhoto={(next) => {
                        setIndex(pageIndex);
                        setPhotoIndex(next);
                        setSwapOpen(false);
                        setFormat(null);
                      }}
                      onCropMove={(photo, dx, dy) => {
                        setPages((current) =>
                          current.map((entry, i) =>
                            i === pageIndex
                              ? {
                                  ...entry,
                                  photos: entry.photos.map((shot, p) =>
                                    p === photo
                                      ? {
                                          ...shot,
                                          cropX: Math.max(0, Math.min(100, shot.cropX + dx / 4)),
                                          cropY: Math.max(0, Math.min(100, shot.cropY + dy / 4)),
                                        }
                                      : shot,
                                  ),
                                }
                              : entry,
                          ),
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          {cropping ? (
            <div className="absolute left-1/2 top-4 z-[6] flex -translate-x-1/2 items-center gap-3 rounded-xl bg-white py-1.5 pl-3.5 pr-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
              <span className="text-[13px]">Drag to reposition · scroll to zoom</span>
              <button
                type="button"
                className={appButtonClass("accent", "sm")}
                onClick={() => {
                  setCropping(false);
                  void persistNow({ pages, brand: draft.brand, style: draft.style });
                }}
              >
                Done
              </button>
            </div>
          ) : null}
          <div className="absolute bottom-3.5 left-1/2 z-[5] flex max-w-[calc(100%-16px)] -translate-x-1/2 flex-nowrap items-center gap-0.5 overflow-x-auto whitespace-nowrap rounded-xl border border-line bg-white px-1.5 py-1 shadow-[0_10px_30px_-10px_rgba(12,13,15,0.3)]">
            <IconButton
              label="Previous page"
              side="top"
              onClick={() => {
                setIndex((value) => Math.max(0, value - 1));
                if (index === 0) toast("Already on the first page");
              }}
            >
              <ChevronLeft aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <span className="whitespace-nowrap px-1.5 text-[13px]">
              {flipbook && rightIndex != null ? (
                <>
                  Pages {leftIndex + 1}–{rightIndex + 1} of {pages.length}
                </>
              ) : (
                <>
                  Page {index + 1} of {pages.length}
                </>
              )}
            </span>
            <IconButton
              label="Next page"
              side="top"
              onClick={() => {
                setIndex((value) => Math.min(pages.length - 1, value + 1));
                if (index === pages.length - 1) toast("Already on the last page");
              }}
            >
              <ChevronRight aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <i className="mx-1 h-5 w-px bg-line" />
            {draft.style.format === "flipbook" && !phoneUi ? (
              <IconButton
                label={spreadView ? "Single page" : "Flipbook"}
                side="top"
                pressed={spreadView}
                onClick={() => setSpreadView((value) => !value)}
              >
                <Monitor aria-hidden size={18} strokeWidth={1.8} />
              </IconButton>
            ) : null}
            <IconButton label="Undo" side="top" onClick={undo}>
              <Undo2 aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton label="Viewer features (7 standard)" side="top" onClick={() => setInspector("premium")}>
              <Star aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton label="Page layout" side="top" onClick={() => setLayoutOpen(true)}>
              <LayoutGrid aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              label="Move page up"
              side="top"
              onClick={() => {
                remember();
                commitPages(reorderPageAtomic(pages, index, Math.max(0, index - 1)));
              }}
            >
              <ChevronUp aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              label="Move page down"
              side="top"
              onClick={() => {
                remember();
                commitPages(reorderPageAtomic(pages, index, Math.min(pages.length - 1, index + 1)));
              }}
            >
              <ChevronDown aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              label="Duplicate page"
              side="top"
              onClick={() => {
                const partner = spreadPartnerIndex(pages, index);
                if (pages.length + (partner != null ? 2 : 1) > MAX_PAGES) {
                  toast("This book is at the page limit.");
                  return;
                }
                remember();
                const next = duplicatePageAtomic(pages, index, `p-${Date.now().toString(36)}`);
                commitPages(next);
                setIndex(index + (partner != null ? 2 : 1));
              }}
            >
              <Copy aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              label="Hide page in book"
              side="top"
              onClick={() => {
                remember();
                commitPages(hidePageAtomic(pages, index));
              }}
            >
              {page.hidden ? <Eye aria-hidden size={18} strokeWidth={1.8} /> : <EyeOff aria-hidden size={18} strokeWidth={1.8} />}
            </IconButton>
            <IconButton
              label="Delete page"
              side="top"
              onClick={() => {
                const partner = spreadPartnerIndex(pages, index);
                if (pages.length - (partner != null ? 2 : 1) < 1) {
                  toast("A book needs at least one page.");
                  return;
                }
                remember();
                const next = deletePageAtomic(pages, index);
                commitPages(next);
                setIndex(Math.max(0, Math.min(index, next.length - 1)));
              }}
            >
              <Trash2 aria-hidden size={18} strokeWidth={1.8} />
            </IconButton>
          </div>
        </div>

        <div className="relative flex flex-col items-center gap-1 border-l border-line bg-white py-2.5">
          <Link href={`/new/${intake}/details`} aria-label="Facts · price, beds, HOA" title="Facts · price, beds, HOA" className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft hover:bg-paper-2">
            <FileText aria-hidden size={18} strokeWidth={1.8} />
          </Link>
          <Link href={`/new/${intake}/details`} aria-label="Photos + chapters" title="Photos + chapters" className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft hover:bg-paper-2">
            <ImageIcon aria-hidden size={18} strokeWidth={1.8} />
          </Link>
          <Link href="/app/brand" aria-label="Brand · colors, logo, contact" title="Brand · colors, logo, contact" className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft hover:bg-paper-2">
            <Palette aria-hidden size={18} strokeWidth={1.8} />
          </Link>
          <IconButton label="Photos" side="left" onClick={() => setInspector("photos")}>
            <ImageIcon aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <IconButton label="Format and design" side="left" onClick={() => setInspector("style")}>
            <Sparkles aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <IconButton label="Ask Folio" side="left" onClick={() => setFolioOpen(true)}>
            <Star aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <Link href="/app/3d-jobs" aria-label="Add-ons · 360°, 3D walk" title="Add-ons · 360°, 3D walk" className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft hover:bg-paper-2">
            <Box aria-hidden size={18} strokeWidth={1.8} />
          </Link>
          <i className="my-1 h-px w-6 bg-line" />
          <Link href="/app/analytics" aria-label="Analytics" title="Analytics" className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft hover:bg-paper-2">
            <BarChart3 aria-hidden size={18} strokeWidth={1.8} />
          </Link>
          <IconButton label="Brochure status" side="left" onClick={() => setStatusOpen(true)}>
            <Settings aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
          <IconButton
            label="Accent color"
            side="left"
            onClick={() => {
              remember();
              const accent = draft.brand.colors.accent === "#B08D4C" ? "#FF5A1F" : "#B08D4C";
              const brand = { ...draft.brand, colors: { ...draft.brand.colors, accent } };
              setDraft((current) => ({ ...current, brand }));
              void persistNow({ brand, pages, style: draft.style, status: draft.status });
            }}
          >
            <span className="block size-3.5 rounded-full" style={{ background: draft.brand.colors.accent }} />
          </IconButton>
        </div>
      </div>
      <AskFolioPanel
        open={folioOpen}
        onClose={() => setFolioOpen(false)}
        canUndo={folioUndo}
        onUndo={() => {
          undo();
          setFolioUndo(false);
        }}
        onAsk={(prompt) => {
          remember();
          const preview = mockFolioBrochurePatch(prompt, draft, pages);
          if (preview.pages) commitPages(preview.pages);
          if (preview.patch.facts) {
            setDraft((current) => ({ ...current, facts: preview.patch.facts! }));
            void persistNow({ facts: preview.patch.facts, pages: preview.pages ?? pages, brand: draft.brand, style: draft.style, status: draft.status });
          }
          setFolioUndo(true);
          toast(preview.summary);
        }}
      />
      </div>

      {inspector ? (
        <aside className="fixed bottom-16 right-[62px] z-40 w-[280px] rounded-[18px] border border-line bg-white p-3 shadow-float max-[760px]:hidden" aria-label="Inspector">
          <div className="mb-3 flex gap-1">
            {(["style", "photos", "premium"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${inspector === tab ? "bg-ink text-white" : "bg-paper-2"}`}
                onClick={() => setInspector(tab)}
              >
                {tab === "style" ? "Style" : tab === "photos" ? "Photos" : "Premium"}
              </button>
            ))}
            <button type="button" className="ml-auto text-[12px] font-semibold" onClick={() => setInspector(null)}>
              Close
            </button>
          </div>
          {inspector === "style" ? bookStyleTools : null}
          {inspector === "photos" ? (
            <PhotoLibrary
              photos={choices.map((choice) => ({
                id: choice.id,
                name: choice.name,
                src: choice.src,
                uploaded: true,
                placed: pages.some((item) => item.photos.some((photo) => photo.src === choice.src || photo.photoId === choice.id)),
              }))}
              onPick={(photo) => {
                if (photoIndex == null && page.photos[0]) setPhotoIndex(0);
                const target = photoIndex ?? 0;
                updatePage((current) => ({
                  ...current,
                  photos: current.photos.map((item, i) =>
                    i === target ? { ...item, photoId: photo.id, src: persist ? item.src : photo.src, caption: emptySlot(photo.name) } : item,
                  ),
                }));
              }}
            />
          ) : null}
          {inspector === "premium" ? (
            <PremiumToggles
              style={draft.style}
              onChange={(style) => {
                remember();
                setDraft((current) => ({ ...current, style }));
                void persistNow({ pages, brand: draft.brand, style, status: draft.status });
              }}
            />
          ) : null}
        </aside>
      ) : null}
      {formatBar}

      {phoneUi ? (
        <>
          <Sheet open={photoIndex != null && !cropping} onOpenChange={(open) => !open && setPhotoIndex(null)}>
            <SheetContent>
              <SheetTitle className="mb-3 text-[15px] font-semibold">Photo</SheetTitle>
              {photoTools}
            </SheetContent>
          </Sheet>
          <Sheet open={layoutOpen} onOpenChange={setLayoutOpen}>
            <SheetContent>
              <SheetTitle className="mb-3 text-[15px] font-semibold">Layout</SheetTitle>
              {layoutTools}
            </SheetContent>
          </Sheet>
          <Sheet open={bookStyleOpen} onOpenChange={setBookStyleOpen}>
            <SheetContent>
              <SheetTitle className="mb-3 text-[15px] font-semibold">Format and design</SheetTitle>
              {bookStyleTools}
            </SheetContent>
          </Sheet>
          <Sheet open={statusOpen} onOpenChange={setStatusOpen}>
            <SheetContent>
              <SheetTitle className="mb-3 text-[15px] font-semibold">Brochure status</SheetTitle>
              {statusTools}
            </SheetContent>
          </Sheet>
        </>
      ) : (
        <>
          {photoIndex != null && !cropping ? (
            <div className="fixed z-[70] rounded-pop border border-line bg-panel p-1.5 shadow-pop" style={{ top: 180, right: 70 }}>
              {photoTools}
            </div>
          ) : null}
          {layoutOpen ? (
            <div className="fixed bottom-16 left-1/2 z-[70] -translate-x-1/2 rounded-pop border border-line bg-panel p-2 shadow-pop">{layoutTools}</div>
          ) : null}
          {bookStyleOpen ? (
            <div className="fixed right-[62px] top-[180px] z-[70] w-[320px] rounded-pop border border-line bg-panel p-3 shadow-pop">{bookStyleTools}</div>
          ) : null}
          {statusOpen ? (
            <div className="fixed right-[62px] top-[250px] z-[70] w-[190px] rounded-pop border border-line bg-panel p-2 shadow-pop">{statusTools}</div>
          ) : null}
        </>
      )}
      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        live={draft.status === "live" && Boolean(liveUrl)}
        url={liveUrl}
        persist={persist}
        variant="drawer"
        onPublish={() => void publishBook()}
      />
    </div>
  );
}
