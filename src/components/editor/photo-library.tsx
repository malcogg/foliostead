"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";

export type LibraryPhoto = { id: string; name: string; src: string; uploaded: boolean; placed: boolean };

export function PhotoLibrary({
  photos,
  slotLabel,
  slotSrc,
  onPick,
  onUpload,
  onDrop,
}: {
  photos: LibraryPhoto[];
  slotLabel: string;
  slotSrc?: string;
  onPick: (photo: LibraryPhoto) => void;
  onUpload: () => void;
  onDrop: () => void;
}) {
  const [folder, setFolder] = useState<"All" | "Uploaded" | "Unused">("All");
  const counts = {
    All: photos.length,
    Uploaded: photos.filter((photo) => photo.uploaded).length,
    Unused: photos.filter((photo) => !photo.placed).length,
  };
  const visible = useMemo(
    () =>
      photos.filter((photo) => {
        if (folder === "Uploaded") return photo.uploaded;
        if (folder === "Unused") return !photo.placed;
        return true;
      }),
    [folder, photos],
  );
  return (
    <div>
      <div className="flex items-center gap-1.5 py-3 text-[12.5px] font-semibold text-[var(--studio-text)]">Project Photo Library</div>
      <div className="mb-2.5 flex items-center gap-2 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2.5 py-2 text-[12px] text-[var(--studio-text-secondary)]">
        <span className="size-[26px] shrink-0 overflow-hidden rounded-[5px] bg-[var(--bg-elevated)]">
          {slotSrc ? <img src={slotSrc} alt="" className="h-full w-full object-cover" /> : null}
        </span>
        <span>
          Replacing <b className="font-medium text-[var(--studio-text)]">{slotLabel}</b>
        </span>
      </div>
      <div role="tablist" aria-label="Photo folders" className="mb-2.5 flex gap-1">
        {(["All", "Uploaded", "Unused"] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={folder === id}
            onClick={() => setFolder(id)}
            className={cn(
              "inline-flex h-[26px] items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-[11.5px] font-medium",
              folder === id ? "border-transparent bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]" : "border-[var(--border-subtle)] bg-[var(--input-bg)] text-[var(--studio-text-secondary)]",
            )}
          >
            {id} <span className="text-[10.5px] opacity-55">{counts[id]}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {visible.length === 0 ? (
          <p className="col-span-2 text-[11.5px] leading-[1.45] text-[var(--studio-text-muted)]">Every photo is placed in the book.</p>
        ) : (
          visible.map((photo) => (
            <button
              key={photo.id}
              type="button"
              aria-label={`Use ${photo.name}`}
              className={cn(
                "relative aspect-square overflow-hidden rounded-[8px] border border-[var(--border-subtle)] bg-[var(--input-bg)]",
                photo.src && photo.src === slotSrc && "shadow-[0_0_0_2px_#111113,0_0_0_3.5px_#F2F2F3]",
              )}
              onClick={() => onPick(photo)}
            >
              {photo.src ? <img src={photo.src} alt="" className="h-full w-full object-cover" /> : null}
              <span className="absolute left-1.5 top-1.5 rounded-[4px] bg-[rgba(17,17,19,.72)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--studio-text)]">
                {photo.uploaded ? "Uploaded" : "Listing"}
              </span>
              <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-3 text-left text-[10px] text-white">
                {photo.name}
              </span>
            </button>
          ))
        )}
      </div>
      <div className="mt-2.5 flex gap-1.5">
        <button
          type="button"
          className="flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-[var(--input-bg)] text-[12px] font-medium text-[var(--studio-text)] hover:bg-[var(--studio-hover)]"
          onClick={onUpload}
        >
          <Plus aria-hidden size={13} strokeWidth={1.9} />
          Upload
        </button>
        <button
          type="button"
          className="flex h-8 flex-1 items-center justify-center whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-[var(--input-bg)] text-[12px] font-medium text-[var(--studio-text)] hover:bg-[var(--studio-hover)]"
          onClick={onDrop}
        >
          Drop photos
        </button>
      </div>
      <p className="mt-2.5 text-[11.5px] leading-[1.45] text-[var(--studio-text-muted)]">
        Click any photo on the spread to choose which slot to replace, then click a thumbnail. Photos come from this listing.
      </p>
    </div>
  );
}
