"use client";

import { designTokens, type BookDesign } from "@/lib/brochure-designs";
import type { BrandColors } from "@/lib/demo/fixtures";
import { realFact } from "@/lib/brochure-facts";
import type { EditorPage, EditorPhoto, PageLayout, TextSlot } from "@/lib/editor-pages";
import { cn } from "@/lib/cn";
import { Slot } from "./slot";

function isBleedLike(layout: PageLayout) {
  return layout === "bleed" || layout === "hero" || layout === "cover";
}

function isTextLike(layout: PageLayout) {
  return layout === "text" || layout === "stats";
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
  const ink = brand.ink;
  const accent = brand.accent;
  const tokens = designTokens(design);
  const bleed = isBleedLike(page.layout);
  const textOnly = isTextLike(page.layout);
  const gallery = page.layout === "gallery";
  const plan = page.layout === "plan";
  return (
    <div
      id="pg"
      data-layout={page.layout}
      data-design={design}
      data-photos={String(page.photos.filter((photo) => photo.src).length)}
      className={cn(
        "relative overflow-hidden",
        phone ? "h-[600px] w-[300px]" : "h-[816px] w-[1056px]",
        textOnly || gallery || plan
          ? "grid grid-cols-1"
          : page.layout === "editorial"
            ? "grid grid-cols-2"
            : "grid grid-cols-[390px_1fr]",
        "grid-rows-[56px_1fr_112px_50px] gap-x-10",
        page.hidden && "opacity-50",
      )}
      style={
        {
          background: tokens.paper,
          color: ink,
          paddingLeft: tokens.padX,
          paddingRight: tokens.padX,
          "--slot-ink": ink,
          "--slot-accent": accent,
          "--slot-muted": brand.muted,
        } as React.CSSProperties
      }
    >
      <div
        className="col-span-full flex items-center justify-between text-[10px] font-semibold uppercase text-[#5E6B66]"
        style={{ borderBottom: tokens.rule, letterSpacing: tokens.tracking }}
      >
        <Slot slot={page.headerLeft} kind="Header" onChange={(next) => onSlot("headerLeft", next)} onSelect={onSelect} />
        <Slot slot={page.headerMid} kind="Header" onChange={(next) => onSlot("headerMid", next)} onSelect={onSelect} />
        <Slot slot={page.headerRight} kind="Header" onChange={(next) => onSlot("headerRight", next)} onSelect={onSelect} />
      </div>
      <div
        className={cn("relative z-[2]", bleed && "mt-10 self-start rounded-lg p-7")}
        style={{
          paddingTop: tokens.padY,
          ...(bleed ? { background: "rgba(250,248,243,0.95)" } : {}),
        }}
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
          className={cn("mb-[22px] mt-3.5 font-normal leading-[1.06] tracking-[-0.01em]", textOnly && "text-[60px]")}
          style={{ fontFamily: tokens.heading, fontSize: textOnly ? "60px" : tokens.headingSize }}
          onChange={(next) => onSlot("heading", next)}
          onSelect={onSelect}
        />
        {page.body.map((slot, index) => (
          <Slot
            key={`${page.id}-body-${index}`}
            as="p"
            slot={slot}
            kind="Body"
            className="mb-3.5 text-[14.5px] leading-[1.65] text-[#2b3350]"
            style={{ fontFamily: tokens.body }}
            onChange={(next) => onSlot(`body.${index}`, next)}
            onSelect={onSelect}
          />
        ))}
      </div>
      {textOnly ? (
        <div />
      ) : (
        <div
          className={cn(
            "grid min-h-0 gap-3.5 pt-[26px]",
            bleed && "absolute inset-x-0 bottom-[50px] top-14 z-[1] grid-rows-1 p-0",
            gallery && page.photos.filter((photo) => photo.src).length <= 1 && "grid-cols-1 grid-rows-1",
            gallery && page.photos.filter((photo) => photo.src).length === 2 && "grid-cols-2 grid-rows-1",
            gallery && page.photos.filter((photo) => photo.src).length >= 3 && "grid-cols-2 grid-rows-2",
            plan && "grid-rows-1",
            !bleed && !gallery && !plan && "grid-rows-2",
          )}
        >
          {page.photos.map((photo, index) => (
            <PhotoFigure
              key={`${page.id}-photo-${index}`}
              photo={photo}
              selected={selectedPhoto === index}
              cropping={cropping && selectedPhoto === index}
              hideSecond={bleed && index === 1}
              contain={plan}
              onOpen={() => onPhoto(index)}
              onCaption={(next) => onSlot(`photos.${index}.caption`, next)}
              onSelect={onSelect}
              onCropMove={(dx, dy) => onCropMove(index, dx, dy)}
            />
          ))}
        </div>
      )}
      <div className={cn("col-span-full grid grid-cols-5 items-end gap-6 pb-4", bleed && "invisible")}>
        {page.stats.filter((stat) => realFact(stat.value.text)).map((stat, index) => (
          <div key={`${page.id}-stat-${index}`} className="flex flex-col items-start gap-1.5 pt-3" style={{ borderTop: `2px solid ${ink}` }}>
            <Slot
              as="b"
              slot={stat.value}
              kind="Stat"
              className="font-serif text-[30px] font-normal leading-none"
              onChange={(next) => onSlot(`stats.${index}.value`, next)}
              onSelect={onSelect}
            />
            <Slot
              slot={stat.label}
              kind="Label"
              className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E6B66]"
              onChange={(next) => onSlot(`stats.${index}.label`, next)}
              onSelect={onSelect}
            />
          </div>
        ))}
      </div>
      <div
        className="col-span-full flex items-center justify-between text-[11px] text-[#5E6B66]"
        style={{ borderTop: tokens.rule }}
      >
        <b className="text-[14px] font-medium" style={{ color: ink, fontFamily: tokens.heading }}>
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
  hideSecond,
  contain,
  onOpen,
  onCaption,
  onSelect,
  onCropMove,
}: {
  photo: EditorPhoto;
  selected: boolean;
  cropping: boolean;
  hideSecond: boolean;
  contain: boolean;
  onOpen: () => void;
  onCaption: (next: TextSlot) => void;
  onSelect: (kind: string, node: HTMLElement) => void;
  onCropMove: (dx: number, dy: number) => void;
}) {
  if (hideSecond) return null;
  return (
    <figure
      tabIndex={0}
      aria-label={`Photo: ${photo.caption.text || "photo"}. Click to swap or crop`}
      className={cn(
        "relative m-0 min-h-0 cursor-pointer overflow-hidden rounded-md outline-none hover:shadow-[0_0_0_2px_rgba(255,90,31,0.7)]",
        selected && "shadow-[0_0_0_3px_#FF5A1F]",
        cropping && "z-[3] cursor-move shadow-[0_0_0_3px_#FF5A1F,0_0_0_9999px_rgba(12,13,15,0.35)]",
        !photo.src && "bg-[repeating-linear-gradient(45deg,#EFEDE7_0_10px,#E6E3DB_10px_20px)]",
      )}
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
      {photo.src ? (
        <img
          src={photo.src}
          alt=""
          className={cn("h-full w-full", contain ? "object-contain bg-white" : "object-cover")}
          style={{
            objectPosition: `${photo.cropX}% ${photo.cropY}%`,
            transform: `scale(${photo.cropZoom})`,
          }}
        />
      ) : (
        <div className="grid h-full place-items-center text-[13px] font-semibold text-[#5E6B66]">Add photo</div>
      )}
      {photo.showCaption ? (
        <Slot
          as="figcaption"
          slot={photo.caption}
          kind="Caption"
          className="absolute bottom-2.5 left-3 rounded-[5px] bg-[rgba(16,27,58,0.5)] px-2 py-1 text-[11px] font-semibold leading-[1.2] text-white"
          onChange={onCaption}
          onSelect={onSelect}
        />
      ) : null}
    </figure>
  );
}
