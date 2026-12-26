"use client";

import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  Minus,
  Monitor,
  PanelRight,
  Plus,
  Redo2,
  Smartphone,
  Star,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { IconButton } from "@/components/ui/icon-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tooltip } from "@/components/ui/tooltip";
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
  MAX_PAGES,
  planPhotoSrc,
  samplePhotoChoices,
  spreadPartnerIndex,
  type EditorPage,
  type PageLayout,
  type TextSlot,
} from "@/lib/editor-pages";
import { FLAGSHIP_PAGE_CSS } from "@/lib/flagship-css";
import { uploadBrochurePhoto } from "@/lib/photo-upload-client";
import { FormatBar } from "./format-bar";
import { PageCanvas } from "./page-canvas";
import { ShareModal } from "./share-modal";
import { FoldSheetStage } from "./fold-sheet-stage";
import { PageThumb } from "./page-thumb";
import { EditorMoreMenu } from "./editor-more-menu";
import { StudioInspector, type InspectorTab } from "./studio-inspector";
import { MobileEditorChrome } from "./mobile-editor-chrome";
import { StudioShellRail } from "@/components/app/studio-shell-rail";
import { LiveBuildStage } from "./live-build-stage";
import { StudioRightRail } from "./studio-right-rail";
import { AskFolioPanel } from "./ask-folio-panel";
import { PublishModal } from "./publish-modal";
import { premiumOnCount } from "./premium-toggles";
import { brochureDocument } from "@/lib/brochure-document";
import { isFoldFormat } from "@/lib/brochure-formats";
import { designLabel, tokensForStyle } from "@/lib/brochure-designs";
import { isStylePackId } from "@/lib/style-packs";
import { formatLayout, type FoldSide } from "@/lib/format-layouts";
import { TextFormatBar } from "./text-format-bar";
import { AccountButton } from "@/components/app/account-button";
import { sharePageUrl } from "@/lib/brochure-og";
import { mockFolioBrochurePatch } from "@/lib/folio-mock";

type History = { pages: EditorPage[]; brand: BrochureDraft["brand"]; style: BrochureDraft["style"]; status: BrochureDraft["status"] };

function clonePages(pages: EditorPage[]) {
  return JSON.parse(JSON.stringify(pages)) as EditorPage[];
}

function HeaderHairline() {
  return <i data-studio-hairline aria-hidden className="h-4 w-px shrink-0" />;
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
    const query = window.matchMedia("(max-width: 768px)");
    const apply = () => setPhone(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return phone;
}

export function BrochureEditor({ persist, draft: initial, building = false }: { persist: boolean; draft: BrochureDraft; building?: boolean }) {
  const toast = useToast();
  const phoneUi = usePhone();
  const canvasRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [pages, setPages] = useState(initial.pages);
  const [index, setIndex] = useState(initial.id === "local" ? 3 : 0);
  const [spreadView] = useState(true);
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
  const [cropping, setCropping] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("style");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(true);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishShort, setPublishShort] = useState(false);
  const [publishBalance, setPublishBalance] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [lamp, setLamp] = useState({ x: 50, y: 40 });
  const dragTurn = useRef<{ x: number; moved: boolean } | null>(null);
  const [pageGridOpen, setPageGridOpen] = useState(false);
  const [factsOpen, setFactsOpen] = useState(false);
  const [foldSide, setFoldSide] = useState<FoldSide>("outside");
  const [guides, setGuides] = useState(false);
  const [folioUndo, setFolioUndo] = useState(false);
  const [folioThinking, setFolioThinking] = useState(false);
  const [buildLive, setBuildLive] = useState(building);
  const [buildLabel, setBuildLabel] = useState("Composing your brochure…");
  const [seedPrompt, setSeedPrompt] = useState("");
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(
    initial.flipSlug ? sharePageUrl(initial.flipSlug) : null,
  );
  const liveUrl = publishedUrl ?? (draft.flipSlug ? sharePageUrl(draft.flipSlug) : null);
  const page = pages[index] ?? pages[0];
  const canvasFormat = phoneUi && draft.style.format === "flipbook" ? "single" : draft.style.format;
  const canvasDevice = phoneUi || phoneView ? "mobile" : "desktop";
  const showFlipbook = canvasFormat === "flipbook" && spreadView && !phoneUi && !phoneView && draft.style.wide;
  const flipbook = showFlipbook;
  const formatDoc = brochureDocument({ ...draft, pages }, pages);
  const pair = editorFlipbookPair(pages, index);
  const leftIndex = flipbook ? pair.left : index;
  const rightIndex = flipbook ? pair.right : null;
  const stageWidth = rightIndex != null ? 1632 : 816;
  const rewriteLabel = `Rewrite · ${formatCredits(3).label}`;
  const inspectorReserve = !phoneUi && inspectorOpen ? 308 : 16;
  const toolsReserve = phoneUi ? 16 : 62;
  const canvasCenter = `calc(${toolsReserve}px + (100% - ${toolsReserve + inspectorReserve}px) / 2)`;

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
      const topReserve = phoneUi ? 16 : draft.style.chapters ? 72 : 28;
      const bottomReserve = phoneUi ? 88 : 78;
      const availW = Math.max(120, box.width - toolsReserve - inspectorReserve);
      const availH = Math.max(120, box.height - topReserve - bottomReserve);
      const frame = phoneView ? Math.min(390, availW) : availW;
      const fitted = Math.min(frame / width, availH / height, 1);
      const next = fit ? Math.max(0.05, fitted) : Math.min(3, Math.max(0.2, zoom));
      setPlace({
        scale: next,
        left: Math.round(toolsReserve + (availW - width * next) / 2),
        top: Math.round(Math.max(topReserve, topReserve + (availH - height * next) / 2)),
      });
      setReady(true);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [draft.style.chapters, fit, inspectorOpen, inspectorReserve, phoneUi, phoneView, stageWidth, toolsReserve, zoom]);

  useEffect(() => {
    const stage = canvasRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      setFit(false);
      const factor = event.deltaY < 0 ? 1.08 : 0.92;
      setZoom((value) => Math.min(3, Math.max(0.2, value * factor)));
    };
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key === "=" || event.key === "+") {
        event.preventDefault();
        setFit(false);
        setZoom((value) => Math.min(3, value + 0.1));
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        setFit(false);
        setZoom((value) => Math.max(0.2, value - 0.1));
      } else if (event.key === "0") {
        event.preventDefault();
        setFit(true);
      }
    };
    const distance = (touches: TouchList) => {
      const a = touches[0];
      const b = touches[1];
      if (!a || !b) return 0;
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 2) pinch.current = { distance: distance(event.touches), zoom };
    };
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !pinch.current) return;
      event.preventDefault();
      const next = pinch.current.zoom * (distance(event.touches) / Math.max(1, pinch.current.distance));
      setFit(false);
      setZoom(Math.min(3, Math.max(0.2, next)));
    };
    const onTouchEnd = () => {
      pinch.current = null;
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    stage.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    return () => {
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [zoom]);

  useEffect(() => {
    if (!persist || !building) return;
    let cancelled = false;
    const prompt = (() => {
      try {
        return sessionStorage.getItem("fs-build-prompt") ?? draft.facts.description;
      } catch {
        return draft.facts.description;
      }
    })();
    void (async () => {
      setSeedPrompt(prompt);
      setAskOpen(true);
      setBuildLive(true);
      setBuildLabel("Reading uploaded photos…");
      try {
        const response = await fetch(`/api/brochures/${draft.id}/generate`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ prompt }),
        });
        const body = (await response.json()) as { ok?: boolean; draft?: BrochureDraft; message?: string };
        if (cancelled) return;
        if (response.status === 429) {
          setBuildLabel(body.message || "Folio is cooling down. Wait a moment, then build again.");
          setBuildLive(false);
          return;
        }
        const nextPages = body.draft?.pages?.length ? body.draft.pages : pages;
        if (body.draft) setDraft(body.draft);
        const spreads = Math.max(1, Math.ceil(nextPages.length / 2));
        for (let i = 0; i < spreads; i += 1) {
          if (cancelled) return;
          setBuildLabel(`Composing spread ${i + 1} of ${spreads}…`);
          setPages(nextPages.slice(0, Math.min(nextPages.length, (i + 1) * 2)));
          setIndex(Math.min(nextPages.length - 1, i * 2));
          await new Promise((resolve) => window.setTimeout(resolve, 1400));
        }
        setPages(nextPages);
        setBuildLive(false);
      } catch {
        if (!cancelled) setBuildLive(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Live build runs once when the editor opens from /app/new.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [building, persist, draft.id]);

  useEffect(() => {
    if (!persist) return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("checkout") !== "success" || !sessionId) return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/stripe/complete", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const body = (await response.json()) as {
          ok?: boolean;
          published?: { url?: string; draft?: BrochureDraft };
          error?: string;
        };
        if (cancelled) return;
        if (body.published?.draft && body.published.url) {
          setDraft(body.published.draft);
          setPublishedUrl(body.published.url);
          setShareOpen(true);
        } else if (response.status === 402) {
          setPublishShort(true);
          setPublishOpen(true);
        } else if (!response.ok) {
          toast(body.error === "credits" ? "Add credits to publish this brochure." : "Checkout finished. Publish when you are ready.");
        }
        window.history.replaceState({}, "", `/app/brochures/${draft.id}/edit`);
      } catch {
        if (!cancelled) toast("Checkout finished. Publish when you are ready.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [draft.id, persist, toast]);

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
        setPageGridOpen(false);
        setFactsOpen(false);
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
    setPublishing(true);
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
        error?: string;
        balance?: number;
        errors?: { message: string }[];
      };
      if (response.status === 503) {
        toast("Publish is not connected yet.");
        return;
      }
      if (response.status === 402 || body.error === "credits") {
        setPublishBalance(body.balance ?? 0);
        setPublishShort(true);
        setPublishOpen(true);
        return;
      }
      if (!response.ok || !body.ok || !body.url || !body.draft) {
        toast(body.errors?.map((error) => error.message).join(" ") || "The brochure was not published.");
        return;
      }
      setDraft(body.draft);
      setPublishedUrl(body.url);
      setPublishOpen(false);
      setShareOpen(true);
    } catch {
      toast("The brochure was not published.");
    } finally {
      setPublishing(false);
    }
  }

  async function openPublish() {
    if (!persist) {
      toast("Publish is not connected yet.");
      return;
    }
    if (draft.status === "live") {
      await publishBook();
      return;
    }
    setPublishShort(false);
    setPublishOpen(true);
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
    <TextFormatBar
      kind={format.kind}
      slot={activeSlot}
      node={format.node}
      stageRef={canvasRef}
      phoneUi={phoneUi}
      inspectorOpen={inspectorOpen}
      rewriteLabel={rewriteLabel}
      colorsOpen={colorsOpen}
      brand={draft.brand.colors}
      onToggleColors={() => setColorsOpen((open) => !open)}
      onFormat={applyFormat}
      onLink={() => toast("Links are not connected yet.")}
      onRewrite={() => toast("Rewrite is not connected yet.")}
    />
  ) : null;

  const library = choices.map((choice) => ({
    id: choice.id,
    name: choice.name,
    src: choice.src,
    uploaded: persist,
    placed: pages.some((item) => item.photos.some((photo) => photo.src === choice.src || photo.photoId === choice.id)),
  }));
  const slot = photoIndex != null ? page.photos[photoIndex] : page.photos[0];
  const slotLabel = slot?.caption.text || page.headerMid.text || "photo";
  const chapters = pages.reduce<{ label: string; index: number }[]>((rows, item, i) => {
    const label = item.headerMid.text || item.heading.text || `Page ${i + 1}`;
    if (rows.some((row) => row.label === label)) return rows;
    rows.push({ label, index: i });
    return rows;
  }, []);
  const shortDesign = designLabel(draft.style.design, draft.style.pack);
  const shortFormat =
    draft.style.format === "flipbook"
      ? "Flipbook"
      : draft.style.format === "single"
        ? "Single page"
        : draft.style.format === "trifold"
          ? "Letter tri-fold"
          : draft.style.format === "gatefold"
            ? "Gatefold"
            : draft.style.format === "double-gatefold"
              ? "Double gatefold"
              : draft.style.format === "accordion"
                ? "Accordion"
                : draft.style.format === "double-parallel"
                  ? "Double parallel"
                  : "French fold";
  const pageLabel =
    flipbook && rightIndex != null ? `Pages ${leftIndex + 1}–${rightIndex + 1} of ${pages.length}` : `Page ${index + 1} of ${pages.length}`;
  const askContext = `${draft.streetAddress || "Untitled draft"} · ${pageLabel}`;
  const savedLine = persist ? (saved === "Saved" ? "Saved just now" : saved) : "Sample";

  function applyAsk(prompt: string) {
    remember();
    if (!persist) {
      const preview = mockFolioBrochurePatch(prompt, draft, pages);
      if (preview.pages) commitPages(preview.pages);
      if (preview.patch.facts) {
        setDraft((current) => ({ ...current, facts: preview.patch.facts! }));
      }
      setFolioUndo(true);
      return;
    }
    setFolioThinking(true);
    void (async () => {
      try {
        const response = await fetch(`/api/brochures/${draft.id}/folio`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ prompt, pageIndex: index }),
        });
        const body = (await response.json()) as { ok?: boolean; draft?: BrochureDraft; message?: string };
        if (!response.ok || !body.draft) {
          if (body.message) setSaved(body.message);
          return;
        }
        setDraft(body.draft);
        setPages(body.draft.pages);
        setFolioUndo(true);
      } finally {
        setFolioThinking(false);
      }
    })();
  }

  function applyPageLayout(layout: PageLayout) {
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
  }

  function pickPhoto(photo: { id: string; name: string; src: string }) {
    const target = photoIndex ?? 0;
    updatePage((current) => ({
      ...current,
      photos: current.photos.map((item, i) =>
        i === target ? { ...item, photoId: photo.id, src: photo.src, caption: emptySlot(photo.name) } : item,
      ),
    }));
  }

  function addSpread() {
    if (pages.length + 2 > MAX_PAGES) {
      toast("This book is at the page limit.");
      return;
    }
    remember();
    const source = clonePages([page])[0]!;
    const stamp = Date.now().toString(36);
    const left: EditorPage = {
      ...source,
      id: `p-${stamp}-a`,
      heading: emptySlot("New page"),
      layout: "essay",
      spreadSide: undefined,
      spreadId: undefined,
    };
    const right: EditorPage = { ...left, id: `p-${stamp}-b` };
    const withLeft = addPageAtomic(pages, index, left);
    const next = addPageAtomic(withLeft, Math.min(withLeft.length - 1, index + 1), right);
    commitPages(next);
    setIndex(Math.min(next.length - 1, index + 1));
  }

  function setBookFormat(format: BrochureDraft["style"]["format"]) {
    if (draft.style.format === format) {
      toast("This format is selected");
      return;
    }
    remember();
    const style = { ...draft.style, format };
    setDraft((current) => ({ ...current, style }));
    void persistNow({ pages, brand: draft.brand, style, status: draft.status });
  }

  function setBookDesign(design: BrochureDraft["style"]["design"]) {
    remember();
    const style = { ...draft.style, design, pack: isStylePackId(design) ? design : draft.style.pack };
    setDraft((current) => ({ ...current, style }));
    void persistNow({ pages, brand: draft.brand, style, status: draft.status });
  }

  function setBookStyle(style: BrochureDraft["style"]) {
    remember();
    setDraft((current) => ({ ...current, style }));
    void persistNow({ pages, brand: draft.brand, style, status: draft.status });
  }

  return (
    <div
      data-app-ready={ready ? "true" : undefined}
      data-studio
      className="relative grid h-dvh min-h-0 grid-cols-[auto_1fr] grid-rows-[48px_1fr_34px] overflow-hidden bg-[var(--studio-bg)] text-[var(--studio-text)] max-[768px]:block max-[768px]:h-dvh"
    >
      <input
        ref={uploadRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => void replaceUploadedPhoto(event.target.files?.[0])}
      />
      <StudioShellRail
        editor
        onExport={() => {
          if (draft.status === "live" && persist) {
            window.open(`/app/brochures/${draft.id}/pdf`, "_blank");
            return;
          }
          toast(draft.status === "live" ? "Print PDF is not connected yet." : "Publish this brochure to download the PDF.");
        }}
      />

      <header className="col-start-2 flex min-w-0 items-center gap-1 overflow-hidden px-2.5 max-[768px]:hidden">
        <div className="flex min-w-0 shrink items-center gap-1.5 overflow-hidden text-[13px] text-[#A1A1A8]">
          <BookOpen aria-hidden size={15} strokeWidth={1.8} className="shrink-0 text-[#6E6E76]" />
          <Link href="/app/brochures" className="shrink-0 text-[#A1A1A8] no-underline hover:text-white">
            Brochures
          </Link>
          <span className="shrink-0 text-[#4A4A50]">/</span>
          <b className="min-w-[72px] max-w-[160px] shrink truncate font-medium text-[#F2F2F3] xl:max-w-[220px]">{draft.streetAddress || "Untitled draft"}</b>
          <span className="shrink-0 rounded-[6px] border border-white/[0.08] bg-[#232326] px-1.5 py-0.5 text-[11px] text-[#C9C9CE]">
            {draft.status === "live" ? "Live" : draft.status === "archived" ? "Archived" : "Draft"}
          </span>
        </div>
        <HeaderHairline />
        <FormatBar
          format={draft.style.format}
          phoneView={phoneView}
          onFormat={setBookFormat}
          onPhoneView={(phone) => {
            if (phoneView === phone) toast(phone ? "Already on the phone view" : "Already on the desktop page");
            setPhoneView(phone);
          }}
        />
        <HeaderHairline />
        <div className="flex shrink-0 items-center gap-0.5">
          <button type="button" className="inline-flex h-[30px] items-center gap-1.5 rounded-[8px] px-2 text-[12.5px] font-medium text-[#C9C9CE] hover:bg-white/5 hover:text-white" onClick={saveDraft}>
            <Check aria-hidden size={13} strokeWidth={2} />
            {saved === "Saved" || saved === "Sample" ? "Saved" : saved}
          </button>
          <IconButton label="Undo (⌘Z)" side="bottom" className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white" onClick={undo}>
            <Undo2 aria-hidden size={15} strokeWidth={1.8} />
          </IconButton>
          <IconButton label="Redo (⇧⌘Z)" side="bottom" className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white" onClick={redo}>
            <Redo2 aria-hidden size={15} strokeWidth={1.8} />
          </IconButton>
          <span className="flex items-center">
            <IconButton
              label="Zoom out"
              side="bottom"
              className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white"
              onClick={() => {
                setFit(false);
                setZoom((value) => Math.max(0.2, value - 0.1));
              }}
            >
              <Minus aria-hidden size={15} strokeWidth={1.8} />
            </IconButton>
            <Tooltip label="Fit to screen" side="bottom">
              <button
                type="button"
                aria-label="Fit to screen"
                className="h-[30px] rounded-[8px] px-1.5 text-[12.5px] font-medium text-[#C9C9CE] hover:bg-white/5 hover:text-white"
                onClick={() => {
                  if (fit) toast("Already fit");
                  setFit(true);
                }}
              >
                Fit
              </button>
            </Tooltip>
            <IconButton
              label="Zoom in"
              side="bottom"
              className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white"
              onClick={() => {
                setFit(false);
                setZoom((value) => Math.min(3, value + 0.1));
              }}
            >
              <Plus aria-hidden size={15} strokeWidth={1.8} />
            </IconButton>
          </span>
        </div>
        <HeaderHairline />
        <div className="flex shrink-0 items-center gap-0.5">
          <IconButton
            label="Desktop page"
            side="bottom"
            className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white"
            pressed={!phoneView}
            onClick={() => {
              if (!phoneView) toast("Already on the desktop page");
              setPhoneView(false);
            }}
          >
            <Monitor aria-hidden size={15} strokeWidth={1.8} />
          </IconButton>
          <IconButton
            label="Phone view"
            side="bottom"
            className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white"
            pressed={phoneView}
            onClick={() => {
              if (phoneView) toast("Already on the phone view");
              setPhoneView(true);
            }}
          >
            <Smartphone aria-hidden size={15} strokeWidth={1.8} />
          </IconButton>
          <IconButton label="Preview flipbook" side="bottom" className="size-[30px] text-[#C9C9CE] hover:bg-white/5 hover:text-white" onClick={() => toast("Preview is not connected yet.")}>
            <Eye aria-hidden size={15} strokeWidth={1.8} />
          </IconButton>
        </div>
        <HeaderHairline />
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <button type="button" aria-label="Share · link, QR, embed" className="h-[30px] rounded-[8px] px-2 text-[12.5px] font-medium text-[#C9C9CE] hover:bg-white/5 hover:text-white" onClick={() => setShareOpen(true)}>
            Share
          </button>
          <button type="button" aria-label="Rebuild pages from listing" className="h-[30px] whitespace-nowrap rounded-[8px] px-2 text-[12.5px] font-medium text-[#C9C9CE] hover:bg-white/5 hover:text-white" onClick={() => void rebuildPages()}>
            Rebuild pages
          </button>
          <button
            type="button"
            aria-pressed={inspectorOpen}
            className={`inline-flex h-[30px] items-center gap-1.5 rounded-[8px] px-2 text-[12.5px] font-medium ${inspectorOpen ? "bg-white/10 text-white" : "text-[#C9C9CE] hover:bg-white/5 hover:text-white"}`}
            onClick={() => setInspectorOpen((open) => !open)}
          >
            <PanelRight aria-hidden size={14} strokeWidth={1.8} />
            Inspector
          </button>
          <ThemeToggle className="size-[30px]" />
          <AccountButton />
          <EditorMoreMenu
            onRebuild={() => void rebuildPages()}
            onPrint={() => {
              if (draft.status === "live" && persist) {
                window.open(`/app/brochures/${draft.id}/pdf?kind=print`, "_blank");
                return;
              }
              toast(draft.status === "live" ? "Print PDF is not connected yet." : "Publish this brochure to download the PDF.");
            }}
            onShare={() => setShareOpen(true)}
            onGuides={() => setGuides((value) => !value)}
            onSide={() => setFoldSide((value) => (value === "outside" ? "inside" : "outside"))}
            side={foldSide}
            guides={guides}
          />
          <button type="button" className="inline-flex h-[30px] items-center rounded-[8px] bg-white px-3 text-[12.5px] font-semibold text-[#0D0D0F] hover:bg-[#F4F4F5]" onClick={() => void openPublish()}>
            Publish
          </button>
        </div>
      </header>

      <div className="col-start-2 flex min-h-0 min-w-0 pr-2.5 max-[768px]:absolute max-[768px]:inset-x-0 max-[768px]:bottom-0 max-[768px]:top-[52px] max-[768px]:pr-0">
        <div
          ref={canvasRef}
          data-stage
          data-theater={draft.style.theater ? "true" : "false"}
          className={`relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-[18px] border border-white/10 max-[768px]:rounded-t-[20px] max-[768px]:rounded-b-none max-[768px]:border-0 ${draft.style.theater ? "bg-[#070708]" : "bg-[var(--studio-stage)]"}`}
          onPointerMove={(event) => {
            if (!draft.style.readingLight) return;
            const box = event.currentTarget.getBoundingClientRect();
            setLamp({
              x: ((event.clientX - box.left) / Math.max(1, box.width)) * 100,
              y: ((event.clientY - box.top) / Math.max(1, box.height)) * 100,
            });
          }}
          onPointerDown={(event) => {
            const target = event.target as HTMLElement;
            if (format && !target.closest("[data-fmtbar]") && !target.closest("[data-kind]")) {
              setFormat(null);
              setColorsOpen(false);
            }
            if (!draft.style.dragTurn) return;
            dragTurn.current = { x: event.clientX, moved: false };
          }}
          onPointerUp={(event) => {
            if (!draft.style.dragTurn || !dragTurn.current) return;
            const dx = event.clientX - dragTurn.current.x;
            dragTurn.current = null;
            if (Math.abs(dx) < 40) return;
            setIndex((value) => Math.max(0, Math.min(pages.length - 1, value + (dx < 0 ? 1 : -1))));
          }}
        >
          {buildLive ? <LiveBuildStage label={buildLabel} /> : null}
          {draft.style.readingLight ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[5]"
              style={{
                background: `radial-gradient(circle at ${lamp.x}% ${lamp.y}%, rgba(255,236,196,.22), rgba(7,7,8,.55) 58%)`,
              }}
            />
          ) : null}
          {draft.style.matchingPdf ? (
            <div aria-hidden className="pointer-events-none absolute inset-3 z-[6] border border-dashed border-[#B08D4C]/70">
              <i className="absolute -left-1.5 -top-1.5 size-3 border-l border-t border-[#B08D4C]" />
              <i className="absolute -right-1.5 -top-1.5 size-3 border-r border-t border-[#B08D4C]" />
              <i className="absolute -bottom-1.5 -left-1.5 size-3 border-b border-l border-[#B08D4C]" />
              <i className="absolute -bottom-1.5 -right-1.5 size-3 border-b border-r border-[#B08D4C]" />
            </div>
          ) : null}
          <style>{FLAGSHIP_PAGE_CSS}</style>
          {draft.style.chapters && !phoneUi && !isFoldFormat(canvasFormat) ? (
            <div
              className="absolute top-3.5 z-[8] flex -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/[0.08] bg-[#18181B] p-1 shadow-[0_8px_20px_-12px_rgba(0,0,0,.55)]"
              aria-label="Story chapters"
              style={{
                left: canvasCenter,
                maxWidth: `calc(100% - ${toolsReserve + inspectorReserve + 16}px)`,
              }}
            >
              {chapters.map((chapter, i) => (
                <button
                  key={chapter.label}
                  type="button"
                  aria-current={index === chapter.index || (rightIndex != null && chapter.index === rightIndex) ? "true" : undefined}
                  className={`flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-medium ${index === chapter.index || (rightIndex != null && chapter.index === rightIndex) ? "bg-[#F2F2F3] text-[#0D0D0F]" : "text-[#A1A1A8] hover:text-[#F2F2F3]"}`}
                  onClick={() => setIndex(chapter.index)}
                >
                  <i className="not-italic text-[10px] tabular-nums opacity-60">{String(i + 1).padStart(2, "0")}</i>
                  {chapter.label}
                </button>
              ))}
            </div>
          ) : null}
          {canvasFormat !== "flipbook" ? (
            <FoldSheetStage
              format={canvasFormat}
              doc={formatDoc}
              side={foldSide}
              device={canvasDevice}
              guides={guides && isFoldFormat(canvasFormat)}
              onSide={setFoldSide}
              onGuides={() => setGuides((value) => !value)}
              onSelect={(kind, node) => setFormat({ kind, node })}
              reserveRight={inspectorReserve}
            />
          ) : (
            <>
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
                          onSlot={(path, slotValue) => onSlot(path, slotValue, pageIndex)}
                          onSelect={(kind, node) => {
                            setIndex(pageIndex);
                            setFormat({ kind, node });
                          }}
                          onPhoto={(next) => {
                            setIndex(pageIndex);
                            setPhotoIndex(next);
                            setFormat(null);
                            if (!phoneUi) {
                              setInspectorTab("photos");
                              setInspectorOpen(true);
                            }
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
                <div className="absolute left-1/2 top-4 z-[6] flex -translate-x-1/2 items-center gap-3 rounded-xl bg-white py-1.5 pl-3.5 pr-1.5 text-[#0C0D0F] shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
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
            </>
          )}

          <div className="absolute left-3.5 top-1/2 z-[30] flex -translate-y-1/2 flex-col gap-0.5 rounded-[14px] border border-white/[0.08] bg-[#161618] p-[5px] shadow-[0_14px_30px_-14px_rgba(0,0,0,.55)] max-[768px]:hidden" role="toolbar" aria-label="Editor tools">
            <Tooltip label="Text" side="right">
              <button type="button" aria-label="Text" className="grid size-[34px] place-items-center rounded-[10px] text-[#B9B9C0] hover:bg-white/5 hover:text-white" onClick={() => toast("Click a heading on the page to edit it.")}>
                <Type aria-hidden size={16} strokeWidth={1.9} />
              </button>
            </Tooltip>
            <Tooltip label="Photos" side="right">
              <button
                type="button"
                aria-label="Photos"
                className="grid size-[34px] place-items-center rounded-[10px] text-[#B9B9C0] hover:bg-white/5 hover:text-white"
                onClick={() => {
                  setInspectorTab("photos");
                  setInspectorOpen(true);
                }}
              >
                <ImageIcon aria-hidden size={16} strokeWidth={1.8} />
              </button>
            </Tooltip>
            <Tooltip label="Layout" side="right">
              <button
                type="button"
                aria-label="Layout"
                className="grid size-[34px] place-items-center rounded-[10px] text-[#B9B9C0] hover:bg-white/5 hover:text-white"
                onClick={() => {
                  setInspectorTab("style");
                  setInspectorOpen(true);
                }}
              >
                <LayoutGrid aria-hidden size={16} strokeWidth={1.8} />
              </button>
            </Tooltip>
            <i className="mx-1.5 my-0.5 h-px bg-white/[0.08]" />
            <Tooltip label="Add spread" side="right">
              <button type="button" aria-label="Add spread" className="grid size-[34px] place-items-center rounded-[10px] text-[#B9B9C0] hover:bg-white/5 hover:text-white" onClick={addSpread}>
                <Plus aria-hidden size={16} strokeWidth={1.9} />
              </button>
            </Tooltip>
          </div>

          <div
            className="absolute bottom-[18px] z-[20] flex -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-full border border-white/[0.08] bg-[rgba(17,17,19,.92)] px-1 py-1 text-[#E8E8EA] shadow-[0_12px_30px_-14px_rgba(0,0,0,.55)] backdrop-blur-[12px] max-[768px]:hidden"
            style={{
              left: canvasCenter,
              maxWidth: `calc(100% - ${toolsReserve + inspectorReserve + 16}px)`,
            }}
          >
            <IconButton
              label="Previous page"
              side="top"
              className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white"
              onClick={() => {
                setIndex((value) => Math.max(0, value - 1));
                if (index === 0) toast("Already on the first page");
              }}
            >
              <ChevronLeft aria-hidden size={14} strokeWidth={2} />
            </IconButton>
            <span className="whitespace-nowrap px-2 text-[12.5px] tabular-nums text-[#F2F2F3]">{pageLabel}</span>
            <IconButton
              label="Next page"
              side="top"
              className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white"
              onClick={() => {
                setIndex((value) => Math.min(pages.length - 1, value + 1));
                if (index === pages.length - 1) toast("Already on the last page");
              }}
            >
              <ChevronRight aria-hidden size={14} strokeWidth={2} />
            </IconButton>
            <i className="mx-1 h-4 w-px bg-white/10" />
            <Tooltip label="Viewer features (7 standard)" side="top">
              <button
                type="button"
                aria-label="Viewer features (7 standard)"
                className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] text-[#D4D4D8] hover:bg-white/10 hover:text-white"
                onClick={() => {
                  setInspectorTab("premium");
                  setInspectorOpen(true);
                }}
              >
                <span className="size-1.5 rounded-full bg-[#F2F2F3]" />
                <Star aria-hidden size={14} strokeWidth={1.9} />
                <b className="font-semibold text-white">{premiumOnCount(draft.style)}</b>
              </button>
            </Tooltip>
            <i className="mx-1 h-4 w-px bg-white/10" />
            <IconButton label="Page grid" side="top" className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white" onClick={() => setPageGridOpen((open) => !open)}>
              <LayoutGrid aria-hidden size={15} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              label="Duplicate page"
              side="top"
              className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white"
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
              <Copy aria-hidden size={15} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              label="Hide page in book"
              side="top"
              className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white"
              onClick={() => {
                remember();
                commitPages(hidePageAtomic(pages, index));
              }}
            >
              {page.hidden ? <Eye aria-hidden size={15} strokeWidth={1.8} /> : <EyeOff aria-hidden size={15} strokeWidth={1.8} />}
            </IconButton>
            <IconButton
              label="Delete page"
              side="top"
              className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white"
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
              <Trash2 aria-hidden size={15} strokeWidth={1.8} />
            </IconButton>
            <i className="mx-1 h-4 w-px bg-white/10" />
            <IconButton label="Undo last edit" side="top" className="size-7 text-[#D4D4D8] hover:bg-white/10 hover:text-white" onClick={undo} disabled={past.length === 0}>
              <Undo2 aria-hidden size={14} strokeWidth={1.9} />
            </IconButton>
          </div>

          {pageGridOpen ? (
            <div className="absolute inset-x-8 bottom-16 top-16 z-[28] overflow-auto rounded-[14px] border border-white/10 bg-[#111113] p-4 shadow-[0_24px_50px_-22px_rgba(0,0,0,.55)]">
              <div className="mb-3 flex items-center justify-between text-[13px] text-[#F2F2F3]">
                <b>Pages</b>
                <button type="button" className="text-[#A1A1A8] hover:text-white" onClick={() => setPageGridOpen(false)}>
                  Close
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3 max-[768px]:grid-cols-2">
                {pages.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    title={`Page ${i + 1}`}
                    aria-label={`Page ${i + 1}`}
                    className={`flex flex-col items-center gap-1 text-[11px] ${i === index ? "text-white" : "text-[#A1A1A8]"} ${item.hidden ? "opacity-30" : ""}`}
                    onClick={() => {
                      setIndex(i);
                      setPageGridOpen(false);
                      setPhotoIndex(null);
                      setFormat(null);
                    }}
                  >
                    <PageThumb page={item} pageNumber={i + 1} pageCount={pages.length} draft={{ ...draft, pages }} sample={!persist} width={96} />
                    <span>{i + 1}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {factsOpen ? (
            <div className="absolute left-16 top-16 z-[28] w-[280px] rounded-[14px] border border-white/10 bg-[#111113] p-4 text-[13px] text-[#E8E8EA] shadow-[0_24px_50px_-22px_rgba(0,0,0,.55)]">
              <div className="mb-2 flex items-center justify-between">
                <b>Facts</b>
                <button type="button" className="text-[#A1A1A8]" onClick={() => setFactsOpen(false)}>
                  Close
                </button>
              </div>
              <p>{draft.price || "Price not set"}</p>
              <p className="mt-1 text-[#A1A1A8]">{[draft.facts.beds, draft.facts.baths, draft.facts.sqft].filter(Boolean).join(" · ") || "Beds, baths, and size stay on the listing."}</p>
              <p className="mt-1 text-[#A1A1A8]">{draft.facts.hoa ? `HOA ${draft.facts.hoa}` : "HOA is not on this listing."}</p>
            </div>
          ) : null}

          {phoneUi ? null : formatBar}

          <div className="max-[768px]:hidden">
            <StudioInspector
              open={inspectorOpen}
              tab={inspectorTab}
              onTab={(tab) => {
                setInspectorTab(tab);
                setInspectorOpen(true);
              }}
              onClose={() => setInspectorOpen(false)}
              page={page}
              draft={draft}
              photos={library}
              slotLabel={slotLabel}
              slotSrc={slot?.src}
              onPickPhoto={pickPhoto}
              onUpload={() => {
                if (!persist) {
                  toast("Photo upload is not connected yet.");
                  return;
                }
                if (photoIndex == null) setPhotoIndex(0);
                uploadRef.current?.click();
              }}
              onDrop={() => toast(persist ? "Drop photos onto the listing to add them." : "Photo upload is not connected yet.")}
              onDesign={setBookDesign}
              onLayout={applyPageLayout}
              onStyle={setBookStyle}
              onEditTheme={() => toast(`Theme: ${designLabel(draft.style.design, draft.style.pack)}`)}
              onPageCss={() => toast(`Flagship stylesheet · 816 × 1056 · ${tokensForStyle(draft.style).padX} margins`)}
            />
          </div>
        </div>

        <div className="max-[768px]:hidden">
          <StudioRightRail
            accent={draft.brand.colors.accent || "#B08D4C"}
            onAction={(id) => {
              if (id === "facts") setFactsOpen(true);
              else if (id === "photos") {
                setInspectorTab("photos");
                setInspectorOpen(true);
              } else if (id === "brand") toast("Brand kit is on the Brand kit page.");
              else if (id === "format") {
                setInspectorTab("style");
                setInspectorOpen(true);
              } else if (id === "addons") toast("360° and 3D walk are not connected yet.");
              else if (id === "analytics") toast("Analytics is not connected yet.");
              else if (id === "status") toast(`This brochure is ${draft.status}.`);
              else toast(`Accent ${draft.brand.colors.accent || "#B08D4C"}`);
            }}
          />
        </div>
        <AskFolioPanel
          open={askOpen && !phoneUi}
          onClose={() => setAskOpen(false)}
          onAsk={applyAsk}
          onUndo={() => {
            undo();
            setFolioUndo(false);
          }}
          canUndo={folioUndo}
          context={askContext}
          thinking={folioThinking}
          seedPrompt={seedPrompt}
        />
      </div>

      <footer className="col-start-2 flex items-center justify-between px-3.5 text-[12px] text-[#6E6E76] max-[768px]:hidden">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <i className="size-1.5 rounded-full bg-[#3FB27F]" />
            {savedLine}
          </span>
          <span>
            {shortDesign} · {shortFormat} · {pages.length} pages
            {isFoldFormat(draft.style.format) ? ` · ${formatLayout(draft.style.format).spec}` : ""}
          </span>
          <span>Free preview draft · 1,000 credits to publish</span>
        </div>
        <button
          type="button"
          className={`inline-flex h-[26px] items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium ${askOpen ? "bg-white/10 text-white" : "text-[#D4D4D8] hover:bg-white/5 hover:text-white"}`}
          onClick={() => setAskOpen((open) => !open)}
        >
          <Plus aria-hidden size={13} strokeWidth={2} />
          Ask Folio
        </button>
      </footer>

      {phoneUi ? formatBar : null}

      {phoneUi ? (
        <Sheet open={photoIndex != null && !cropping} onOpenChange={(open) => !open && setPhotoIndex(null)}>
          <SheetContent>
            <SheetTitle className="mb-3 text-[15px] font-semibold">Photo</SheetTitle>
            <div className="grid max-h-[280px] grid-cols-2 gap-1.5 overflow-auto">
              {choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  aria-label={`Use ${choice.name}`}
                  className="aspect-square overflow-hidden rounded-md"
                  onClick={() => {
                    pickPhoto(choice);
                    setPhotoIndex(null);
                  }}
                >
                  <img src={choice.src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="mt-3 text-[13px] font-semibold"
              onClick={() => {
                setCropping(true);
                toast("Drag to reposition");
              }}
            >
              Crop / reposition
            </button>
          </SheetContent>
        </Sheet>
      ) : null}

      <MobileEditorChrome
        title={draft.streetAddress || "Untitled draft"}
        format={canvasFormat}
        style={draft.style}
        onPublish={() => void openPublish()}
        onPrint={() => {
          if (draft.status === "live" && persist) {
            window.open(`/app/brochures/${draft.id}/pdf?kind=print`, "_blank");
            return;
          }
          toast(draft.status === "live" ? "Print PDF is not connected yet." : "Publish this brochure to download the PDF.");
        }}
        onShare={() => setShareOpen(true)}
        onFormat={setBookFormat}
        onPages={() => setPageGridOpen(true)}
        onAsk={applyAsk}
        onStyle={setBookStyle}
      />
      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        live={draft.status === "live" && Boolean(liveUrl)}
        url={liveUrl}
        persist={persist}
        variant="drawer"
        onPublish={() => void openPublish()}
        brochureId={draft.id}
      />
      <PublishModal
        open={publishOpen}
        onOpenChange={setPublishOpen}
        brochureId={draft.id}
        balance={publishBalance}
        short={publishShort}
        pending={publishing}
        onPublish={() => void publishBook()}
      />
    </div>
  );
}
