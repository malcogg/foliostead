"use client";

import { readableOn } from "@/lib/brochure-contrast";
import { designTokens, type BookDesign } from "@/lib/brochure-designs";
import type { BrandColors } from "@/lib/demo/fixtures";
import { realFact } from "@/lib/brochure-facts";
import { allowedPhotoSrc, type EditorPage, type EditorPhoto, type PageLayout, type TextSlot } from "@/lib/editor-pages";
import { cn } from "@/lib/cn";
import { Slot } from "./slot";

function isBleedLike(layout: PageLayout) {
  return layout === "bleed" || layout === "hero" || layout === "cover";
}

function isTextLike(layout: PageLayout) {
  return layout === "text" || layout === "stats";
}

function visiblePhotos(page: EditorPage) {
  const photos = page.photos.filter((photo) => photo.src && allowedPhotoSrc(photo.src));
  return isBleedLike(page.layout) ? photos.slice(0, 1) : photos;
}

export function PageCanvas({
  page,
  pageNumber,
  pageCount,
  brand,
  design = "editorial",
  phone,
  sample,
  selectedPhoto,
  cropping,
  onSlot,
  onSelect,
  onPhoto,
  onCropMove,
}: {
  page: EditorPage;
  pageNumber: number;
  pageCount: number;
  brand: BrandColors;
  design?: BookDesign;
  phone: boolean;
  sample: boolean;
  selectedPhoto: number | null;
  cropping: boolean;
  onSlot: (path: string, next: TextSlot) => void;
  onSelect: (kind: string, node: HTMLElement) => void;
  onPhoto: (index: number) => void;
  onCropMove: (index: number, dx: number, dy: number) => void;
}) {
  const tokens = designTokens(design);
  const ink = readableOn(brand.ink, tokens.paper);
  const accent = readableOn(brand.accent, tokens.paper);
  const muted = readableOn(tokens.small, tokens.paper);
  const bleed = isBleedLike(page.layout);
  const textOnly = isTextLike(page.layout);
  const gallery = page.layout === "gallery";
  const plan = page.layout === "plan";
  const back = page.layout === "back";
  const photos = visiblePhotos(page);
  const split = page.layout === "editorial" || page.layout === "split";
  return (
    <div
      id="pg"
      data-layout={page.layout}
      data-design={design}
      data-photos={String(photos.length)}
      data-phone={phone ? "true" : "false"}
      className={cn(
        "relative grid h-[1056px] w-[816px] grid-cols-1 overflow-hidden",
        split ? "grid-rows-[auto_minmax(0,0.9fr)_minmax(0,1.1fr)_auto_auto]" : "grid-rows-[auto_minmax(0,1fr)_auto_auto]",
        page.hidden && "opacity-50",
      )}
      style={
        {
          background: tokens.paper,
          color: ink,
          padding: `${tokens.padY} ${tokens.padX} 20px`,
          "--slot-ink": ink,
          "--slot-accent": accent,
          "--slot-muted": muted,
        } as React.CSSProperties
      }
    >
      <div
        className="col-span-full flex min-h-9 items-center justify-between gap-3 pb-2.5 text-[10px] font-semibold uppercase"
        style={{ borderBottom: tokens.rule, letterSpacing: tokens.tracking, color: muted }}
      >
        <Slot slot={page.headerLeft} kind="Header" onChange={(next) => onSlot("headerLeft", next)} onSelect={onSelect} />
        <Slot slot={page.headerMid} kind="Header" onChange={(next) => onSlot("headerMid", next)} onSelect={onSelect} />
        <Slot slot={page.headerRight} kind="Header" onChange={(next) => onSlot("headerRight", next)} onSelect={onSelect} />
      </div>
      <div
        className={cn("relative z-[2] min-h-0 overflow-hidden pt-[18px]", bleed && "mt-7 self-start rounded-lg p-6", back && "text-center")}
        style={bleed ? { background: "rgba(250,248,243,0.95)" } : undefined}
      >
        <Slot
          slot={page.kicker}
          kind="Kicker"
          className="inline-block text-[11px] font-bold uppercase tracking-[0.2em]"
          onChange={(next) => onSlot("kicker", next)}
          onSelect={onSelect}
        />
        <Slot
          as="h2"
          slot={page.heading}
          kind="Heading"
          className={cn("mb-4 mt-3 font-normal leading-[1.06] tracking-[-0.01em]", textOnly && "text-[52px]")}
          style={{ fontFamily: tokens.heading, fontSize: textOnly ? "52px" : tokens.headingSize }}
          onChange={(next) => onSlot("heading", next)}
          onSelect={onSelect}
        />
        {page.body.map((slot, index) => (
          <Slot
            key={`${page.id}-body-${index}`}
            as="p"
            slot={slot}
            kind="Body"
            className="mb-3 text-[14.5px] leading-[1.55]"
            style={{ fontFamily: tokens.body, color: readableOn("#2b3350", tokens.paper) }}
            onChange={(next) => onSlot(`body.${index}`, next)}
            onSelect={onSelect}
          />
        ))}
      </div>
      {textOnly || photos.length === 0 ? (
        split ? <div /> : null
      ) : (
        <div
          className={cn(
            "grid min-h-0 gap-3 pt-3",
            bleed && "absolute inset-0 z-[1] grid-rows-1 p-0",
            gallery && photos.length <= 1 && "grid-cols-1 grid-rows-1",
            gallery && photos.length === 2 && "grid-cols-2 grid-rows-1",
            gallery && photos.length >= 3 && "grid-cols-2 grid-rows-2",
            plan && "grid-rows-1",
            back && "grid-cols-[repeat(auto-fit,minmax(120px,160px))] grid-rows-[minmax(120px,160px)] justify-center",
            split && photos.length > 1 && "grid-cols-2 grid-rows-1",
            split && photos.length <= 1 && "grid-cols-1 grid-rows-1",
          )}
        >
          {photos.map((photo) => {
            const index = page.photos.findIndex((item) => item.photoId === photo.photoId && item.src === photo.src);
            return (
              <PhotoFigure
                key={`${page.id}-photo-${photo.photoId}-${index}`}
                photo={photo}
                selected={selectedPhoto === index}
                cropping={cropping && selectedPhoto === index}
                contain={plan}
                radius={tokens.radius}
                onOpen={() => onPhoto(index)}
                onCaption={(next) => onSlot(`photos.${index}.caption`, next)}
                onSelect={onSelect}
                onCropMove={(dx, dy) => onCropMove(index, dx, dy)}
              />
            );
          })}
        </div>
      )}
      <div className={cn("col-span-full grid grid-cols-5 items-end gap-4 py-2", bleed && "invisible")}>
        {page.stats.filter((stat) => realFact(stat.value.text)).map((stat, index) => (
          <div key={`${page.id}-stat-${index}`} className="flex flex-col items-start gap-1.5 pt-2.5" style={{ borderTop: `2px solid ${ink}` }}>
            <Slot
              as="b"
              slot={stat.value}
              kind="Stat"
              className="font-serif text-[28px] font-normal leading-none"
              onChange={(next) => onSlot(`stats.${index}.value`, next)}
              onSelect={onSelect}
            />
            <Slot
              slot={stat.label}
              kind="Label"
              className="text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: muted }}
              onChange={(next) => onSlot(`stats.${index}.label`, next)}
              onSelect={onSelect}
            />
          </div>
        ))}
      </div>
      <div
        className="col-span-full flex min-h-9 items-center justify-between gap-3 pt-2.5 text-[11px]"
        style={{ borderTop: tokens.rule, color: muted }}
      >
        <b className="truncate text-[14px] font-medium" style={{ color: ink, fontFamily: tokens.heading }}>
          {page.headerLeft.text}
        </b>
        <span>
          {sample ? "Sample · " : ""}
          {page.headerRight.text}
        </span>
        <span>
          {String(pageNumber).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

function PhotoFigure({
  photo,
  selected,
  cropping,
  contain,
  radius,
  onOpen,
  onCaption,
  onSelect,
  onCropMove,
}: {
  photo: EditorPhoto;
  selected: boolean;
  cropping: boolean;
  contain: boolean;
  radius: string;
  onOpen: () => void;
  onCaption: (next: TextSlot) => void;
  onSelect: (kind: string, node: HTMLElement) => void;
  onCropMove: (dx: number, dy: number) => void;
}) {
  return (
    <figure
      tabIndex={0}
      aria-label={`Photo: ${photo.caption.text || "photo"}. Click to swap or crop`}
      className={cn(
        "relative m-0 min-h-[120px] cursor-pointer overflow-hidden outline-none hover:shadow-[0_0_0_2px_rgba(255,90,31,0.7)]",
        selected && "shadow-[0_0_0_3px_#FF5A1F]",
        cropping && "z-[3] cursor-move shadow-[0_0_0_3px_#FF5A1F,0_0_0_9999px_rgba(12,13,15,0.35)]",
      )}
      style={{ borderRadius: radius }}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      onPointerDown={(event) => {
        if (!cropping) return;
        const startX = event.clientX;
        const startY = event.clientY;
        const move = (next: PointerEvent) => onCropMove(next.clientX - startX, next.clientY - startY);
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }}
    >
      <img
        src={photo.src}
        alt=""
        className={cn("h-full w-full", contain ? "object-contain bg-white" : "object-cover")}
        style={{
          objectPosition: `${photo.cropX}% ${photo.cropY}%`,
          transform: `scale(${photo.cropZoom})`,
        }}
      />
      {photo.showCaption ? (
        <Slot
          as="figcaption"
          slot={photo.caption}
          kind="Caption"
          className="absolute bottom-2.5 left-3 rounded-[5px] bg-[rgba(16,27,58,0.72)] px-2 py-1 text-[11px] font-semibold leading-[1.2] text-white"
          onChange={onCaption}
          onSelect={onSelect}
        />
      ) : null}
    </figure>
  );
}
