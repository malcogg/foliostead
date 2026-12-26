"use client";

import { useEffect, useId, useRef, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Pill } from "@/components/ui/pill";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";

declare global {
  interface Window {
    folioQr?: { svg: (text: string) => string };
  }
}

function loadQr() {
  if (window.folioQr) return Promise.resolve(window.folioQr);
  return new Promise<NonNullable<Window["folioQr"]>>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-folio-qr]");
    const script = existing ?? document.createElement("script");
    const done = () => {
      if (window.folioQr) resolve(window.folioQr);
      else reject(new Error("qr"));
    };
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", () => reject(new Error("qr")), { once: true });
    if (!existing) {
      script.src = "/assets/qr.js";
      script.async = true;
      script.dataset.folioQr = "true";
      document.head.appendChild(script);
    } else if (window.folioQr) {
      resolve(window.folioQr);
    } else if (existing.dataset.loaded === "true") {
      reject(new Error("qr"));
    }
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
      },
      { once: true },
    );
  });
}

function downloadBlob(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
  URL.revokeObjectURL(href);
}

function QrBlock({ url }: { url: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let cancelled = false;
    void loadQr()
      .then((api) => {
        if (!cancelled) setSvg(api.svg(url));
      })
      .catch(() => {
        if (!cancelled) setSvg("");
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    node.replaceChildren();
    if (!svg) return;
    const parsed = new DOMParser().parseFromString(svg, "image/svg+xml");
    const root = parsed.documentElement;
    if (root.nodeName.toLowerCase() === "svg") node.appendChild(document.importNode(root, true));
  }, [svg]);

  function downloadSvg() {
    if (!svg) return;
    downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), "brochure-qr.svg");
  }

  function downloadPng() {
    if (!svg) return;
    const image = new Image();
    const href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(href);
        return;
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 512, 512);
      ctx.drawImage(image, 0, 0, 512, 512);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(href);
        if (blob) downloadBlob(blob, "brochure-qr.png");
      }, "image/png");
    };
    image.onerror = () => URL.revokeObjectURL(href);
    image.src = href;
  }

  return (
    <div className="mt-4 flex flex-col items-center gap-3">
      <div
        ref={host}
        className="grid size-[168px] place-items-center rounded-[12px] border border-line bg-white p-2 [&>svg]:h-full [&>svg]:w-full"
        data-share-qr={svg ? "ready" : "loading"}
        aria-hidden={!svg}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={appButtonClass("light", "sm")} disabled={!svg} onClick={downloadPng}>
          Download PNG
        </button>
        <button type="button" className={appButtonClass("light", "sm")} disabled={!svg} onClick={downloadSvg}>
          Download SVG
        </button>
      </div>
    </div>
  );
}

export function ShareModal({
  open,
  onOpenChange,
  live,
  url,
  persist,
  brochureId,
  onPublish,
  variant = "sheet",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  live: boolean;
  url: string | null;
  persist: boolean;
  brochureId?: string;
  onPublish?: () => void;
  variant?: "sheet" | "drawer";
}) {
  const toast = useToast();
  const titleId = useId();
  const [copied, setCopied] = useState<"link" | "embed" | null>(null);
  const embed = url
    ? `<${"iframe"} src="${url}" width="100%" height="720" style="border:0" title="Brochure"></${"iframe"}>`
    : "";

  async function copy(kind: "link" | "embed", value: string) {
    try {
      if (!navigator.clipboard?.writeText) {
        toast("Copy is not available in this browser.");
        return;
      }
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied((current) => (current === kind ? null : current)), 1600);
    } catch {
      toast("The link was not copied.");
    }
  }

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        {variant === "drawer" ? (
          <h2 id={titleId} className="font-serif text-[24px] font-[350]">
            {live && url ? "Published" : "Share"}
          </h2>
        ) : (
          <SheetTitle id={titleId} className="font-serif text-[24px] font-[350]">
            {live && url ? "Published" : "Share"}
          </SheetTitle>
        )}
        {variant === "drawer" ? (
          <button type="button" className={appButtonClass("light", "sm")} onClick={() => onOpenChange(false)}>
            Close
          </button>
        ) : null}
      </div>
      {live && url ? (
        <>
          <div className="mt-3">
            <Pill tone="ok">Live</Pill>
          </div>
          <label className="mt-4 flex flex-col gap-1.5 text-[12.5px] font-semibold">
            Live link
            <input
              readOnly
              value={url}
              className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={url} target="_blank" rel="noreferrer" className={appButtonClass("dark", "sm")}>
              Open live book
            </a>
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => void copy("link", url)}>
              {copied === "link" ? "Copied" : "Copy link"}
            </button>
          </div>
          <QrBlock url={url} />
          <label className="mt-4 flex flex-col gap-1.5 text-[12.5px] font-semibold">
            Embed
            <textarea
              readOnly
              value={embed}
              className="min-h-[88px] w-full rounded-[10px] border border-line-strong px-3 py-2.5 text-[13px] font-medium"
            />
          </label>
          <button type="button" className={cnEmbed()} onClick={() => void copy("embed", embed)}>
            {copied === "embed" ? "Copied" : "Copy embed"}
          </button>
          {brochureId ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`/app/brochures/${brochureId}/pdf`} className={appButtonClass("light", "sm")}>
                Client PDF
              </a>
              <a href={`/app/brochures/${brochureId}/pdf?kind=print`} className={appButtonClass("light", "sm")}>
                Print-Bleed PDF
              </a>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-4">
          <p className="text-[14px] text-muted">Publish this brochure to get a permanent live link, QR code, and embed.</p>
          <button
            type="button"
            className={`${appButtonClass("accent")} mt-4`}
            onClick={() => {
              if (!persist) {
                toast("Publish is not connected yet.");
                return;
              }
              onPublish?.();
            }}
          >
            Publish now
          </button>
        </div>
      )}
    </>
  );

  if (variant === "drawer") {
    if (!open) return null;
    return (
      <>
        <div className="fixed inset-0 z-40 bg-ink/45 min-[761px]:hidden" onClick={() => onOpenChange(false)} />
        <aside
          role="complementary"
          aria-labelledby={titleId}
          className="fixed z-40 overflow-y-auto bg-panel shadow-[0_30px_80px_rgba(0,0,0,0.18)] max-[760px]:inset-x-0 max-[760px]:bottom-0 max-[760px]:max-h-[min(92dvh,100dvh)] max-[760px]:rounded-t-[24px] max-[760px]:p-5 min-[761px]:bottom-0 min-[761px]:right-[54px] min-[761px]:top-14 min-[761px]:w-[360px] min-[761px]:border-l min-[761px]:border-line min-[761px]:p-5"
        >
          {body}
        </aside>
      </>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent aria-labelledby={titleId} className="min-[761px]:w-[480px]">
        {body}
      </SheetContent>
    </Sheet>
  );
}

function cnEmbed() {
  return `${appButtonClass("light", "sm")} mt-3`;
}
