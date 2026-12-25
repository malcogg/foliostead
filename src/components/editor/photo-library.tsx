"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";

export type LibraryPhoto = { id: string; name: string; src: string; uploaded: boolean; placed: boolean };

export function PhotoLibrary({
  photos,
  onPick,
}: {
  photos: LibraryPhoto[];
  onPick: (photo: LibraryPhoto) => void;
}) {
  const [folder, setFolder] = useState<"all" | "uploaded" | "unused">("all");
  const visible = useMemo(
    () =>
      photos.filter((photo) => {
        if (folder === "uploaded") return photo.uploaded;
        if (folder === "unused") return !photo.placed;
        return true;
      }),
    [folder, photos],
  );
  return (
    <div>
      <div role="tablist" aria-label="Photo folders" className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", "All"],
            ["uploaded", "Uploaded"],
            ["unused", "Unused"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={folder === id}
            onClick={() => setFolder(id)}
            className={cn(
              "inline-flex h-7 items-center rounded-full bg-paper-2 px-2.5 text-[12px] font-semibold",
              folder === id && "bg-ink text-white",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {visible.map((photo) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`Use ${photo.name}`}
            title={photo.name}
            className="aspect-square overflow-hidden rounded-[8px] bg-paper-2"
            onClick={() => onPick(photo)}
          >
            {photo.src ? <img src={photo.src} alt="" className="h-full w-full object-cover" /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
