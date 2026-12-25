"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CREATE_INTENT_KEY, intentKind, newBrochureHref } from "@/lib/create-intent";

export function PageDrop() {
  const router = useRouter();
  const [over, setOver] = useState(false);

  useEffect(() => {
    function onDrag(event: DragEvent) {
      if (![...event.dataTransfer?.types ?? []].includes("Files")) return;
      event.preventDefault();
      setOver(true);
    }
    function onLeave(event: DragEvent) {
      if (event.relatedTarget) return;
      setOver(false);
    }
    function onDrop(event: DragEvent) {
      if (![...event.dataTransfer?.types ?? []].includes("Files")) return;
      event.preventDefault();
      setOver(false);
      const names = [...(event.dataTransfer?.files ?? [])].map((file) => file.name).slice(0, 24);
      if (!names.length) return;
      const intent = {
        text: "",
        kind: intentKind("", names.length),
        fileNames: names,
        sections: { nearby: true, specs: true, floorPlan: false, walk: true },
      };
      sessionStorage.setItem(CREATE_INTENT_KEY, JSON.stringify(intent));
      router.push(newBrochureHref(intent));
    }
    window.addEventListener("dragover", onDrag);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onDrag);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [router]);

  if (!over) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-ink/35">
      <div className="rounded-card border border-line bg-white px-6 py-5 text-[15px] font-semibold">Drop photos or a PDF to start a brochure</div>
    </div>
  );
}
