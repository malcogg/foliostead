"use client";

import { FlagshipPage } from "@/components/brochure/flagship-page";
import type { BrochureDraft } from "@/lib/brochure-draft";
import type { BookDesign } from "@/lib/brochure-designs";
import type { BrandColors } from "@/lib/demo/fixtures";
import type { EditorPage, TextSlot } from "@/lib/editor-pages";
import { Slot } from "./slot";

export function PageCanvas({
  page,
  pageNumber,
  pageCount,
  brand,
  design = "classic",
  phone,
  sample,
  active = true,
  cropping,
  onSlot,
  onSelect,
  onPhoto,
  onCropMove,
  draft,
}: {
  page: EditorPage;
  pageNumber: number;
  pageCount: number;
  brand: BrandColors;
  design?: BookDesign;
  phone: boolean;
  sample: boolean;
  active?: boolean;
  selectedPhoto: number | null;
  cropping: boolean;
  onSlot: (path: string, next: TextSlot) => void;
  onSelect: (kind: string, node: HTMLElement) => void;
  onPhoto: (index: number) => void;
  onCropMove: (index: number, dx: number, dy: number) => void;
  draft?: Pick<BrochureDraft, "brand" | "style" | "streetAddress" | "price" | "city">;
}) {
  const book = draft ?? {
    brand: {
      companyName: page.headerLeft.text,
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      colors: brand,
    },
    style: {
      layout: "portrait" as const,
      format: "flipbook" as const,
      design,
      theater: true,
      links: true,
      wide: true,
      chapters: true,
      readingLight: true,
      dragTurn: true,
      photoMotion: true,
      matchingPdf: true,
    },
    streetAddress: page.headerRight.text,
    price: page.price?.text ?? "",
    city: page.headerMid.text,
  };
  return (
    <div
      data-cropping={cropping ? "true" : "false"}
      style={{ width: 816, height: 1056 }}
      onClick={(event) => {
        const vellum = (event.target as HTMLElement).closest<HTMLElement>("[data-vellum-toggle]");
        if (vellum) {
          event.stopPropagation();
          const sheet = vellum.closest(".vellum-stage")?.querySelector("[data-vellum-sheet]");
          if (sheet) {
            const peeled = sheet.classList.toggle("peeled");
            vellum.textContent = peeled ? "Lower map" : "Peel / Lift";
          }
          return;
        }
        const target = (event.target as HTMLElement).closest<HTMLElement>("[data-photo-index]");
        if (!target) return;
        const index = Number(target.dataset.photoIndex);
        if (Number.isFinite(index)) onPhoto(index);
      }}
      onPointerDown={(event) => {
        if (!cropping) return;
        const target = (event.target as HTMLElement).closest<HTMLElement>("[data-photo-index]");
        if (!target) return;
        const index = Number(target.dataset.photoIndex);
        if (!Number.isFinite(index)) return;
        const startX = event.clientX;
        const startY = event.clientY;
        const move = (next: PointerEvent) => onCropMove(index, next.clientX - startX, next.clientY - startY);
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }}
    >
      <FlagshipPage
        page={page}
        pageNumber={pageNumber}
        pageCount={pageCount}
        draft={{ ...book, brand: { ...book.brand, colors: brand }, style: { ...book.style, design } }}
        sample={sample}
        phone={phone}
        active={active}
        edit={{
          renderSlot: ({ slot, path, kind, as, className, style }) => (
            <Slot
              slot={slot}
              kind={kind}
              as={as}
              className={className}
              style={style}
              onChange={(next) => onSlot(path, next)}
              onSelect={onSelect}
            />
          ),
        }}
      />
    </div>
  );
}
