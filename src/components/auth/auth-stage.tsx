"use client";

import { BookOpen, FileText, Inbox, Palette, Rotate3d, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const capabilities: { n: string; label: string; icon: LucideIcon }[] = [
  { n: "01", label: "Interactive flipbooks", icon: BookOpen },
  { n: "02", label: "Print-ready PDFs", icon: FileText },
  { n: "03", label: "3D & 360° pages", icon: Rotate3d },
  { n: "04", label: "Built-in lead capture", icon: Inbox },
  { n: "05", label: "Custom brand kits", icon: Palette },
];

const wordmark =
  "font-serif font-[350] leading-none tracking-[-0.03em] text-paper no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" fill="#F6F5F1" />
      <rect x="6" y="4" width="16" height="22" rx="2.2" fill="none" stroke="#0C0D0F" strokeWidth="2" />
      <path d="M22 4l4 4v18a2 2 0 01-2 2H9" fill="none" stroke="#0C0D0F" strokeWidth="2" />
      <rect x="9.5" y="8.5" width="9" height="6.5" rx="1" fill="#FF5A1F" />
      <path d="M9.5 18.5h9M9.5 22h5.5" stroke="#0C0D0F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SceneFlipbook() {
  return (
    <div className="flex h-full items-center justify-center gap-3">
      <div className="h-44 w-[7.5rem] rounded-md border border-ink/15 bg-white p-3">
        <div className="h-16 rounded-sm bg-ink/10" />
        <div className="mt-3 h-px bg-ink/20" />
        <div className="mt-2 h-px w-2/3 bg-ink/20" />
      </div>
      <div className="h-44 w-[7.5rem] rounded-md bg-accent" />
    </div>
  );
}

function ScenePdf() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex h-52 w-40 flex-col rounded-md border border-ink/15 bg-white px-4 py-5">
        <FileText aria-hidden size={22} strokeWidth={1.6} />
        <p className="mt-4 font-serif text-[22px] leading-none">Letter</p>
        <div className="mt-auto space-y-2">
          <div className="h-px bg-ink/20" />
          <div className="h-px bg-ink/20" />
          <div className="h-px w-2/3 bg-ink/20" />
        </div>
      </div>
    </div>
  );
}

function SceneLook() {
  return (
    <div className="flex h-full items-center justify-center">
      <svg viewBox="0 0 120 100" className="h-40 w-48" aria-hidden>
        <polygon points="60,8 108,32 60,56 12,32" fill="#F6F5F1" stroke="#0C0D0F" strokeWidth="1.5" />
        <polygon points="12,32 60,56 60,92 12,68" fill="#E7E4DC" stroke="#0C0D0F" strokeWidth="1.5" />
        <polygon points="60,56 108,32 108,68 60,92" fill="#FF5A1F" stroke="#0C0D0F" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function SceneLead() {
  return (
    <div className="flex h-full flex-col justify-center px-8">
      <p className="font-serif text-[26px] leading-none">Leave a note</p>
      <div className="mt-6 h-9 rounded-full border border-ink/15" />
      <div className="mt-3 h-9 rounded-full border border-ink/15" />
      <div className="mt-4 h-9 w-24 rounded-full bg-accent" />
    </div>
  );
}

function SceneBrand() {
  return (
    <div className="flex h-full flex-col justify-center px-8">
      <p className="font-serif text-[26px] leading-none">Your kit</p>
      <div className="mt-6 flex gap-3">
        <span className="h-12 w-12 rounded-full bg-ink" />
        <span className="h-12 w-12 rounded-full border border-ink/20 bg-paper" />
        <span className="h-12 w-12 rounded-full bg-accent" />
      </div>
    </div>
  );
}

const scenes = [SceneFlipbook, ScenePdf, SceneLook, SceneLead, SceneBrand];

export function AuthStage() {
  const [index, setIndex] = useState(0);
  const active = capabilities[index] ?? capabilities[0];

  useEffect(() => {
    const id = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setIndex((current) => (current + 1) % capabilities.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [index]);

  return (
    <>
      <section className="hidden h-dvh min-w-0 flex-col bg-ink px-10 py-10 text-paper min-[900px]:flex min-[1200px]:px-14">
        <Link href="/" className={`flex items-center gap-3 ${wordmark} text-[28px]`}>
          <Mark className="h-9 w-9" />
          Foliostead
        </Link>
        <div className="flex flex-1 flex-col justify-center">
          <div className="relative mx-auto h-[340px] w-[280px] overflow-hidden rounded-[18px] bg-paper text-ink" aria-hidden>
            {scenes.map((Scene, scene) => {
              const on = scene === index;
              const previous = scene === (index + capabilities.length - 1) % capabilities.length;
              return (
                <div
                  key={capabilities[scene].n}
                  className={cn(
                    "absolute inset-0 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none",
                    on ? "z-10 translate-x-0 opacity-100" : previous ? "z-0 -translate-x-6 opacity-0" : "z-0 translate-x-6 opacity-0",
                  )}
                >
                  <Scene />
                </div>
              );
            })}
          </div>
          <ol className="mx-auto mt-8 w-full max-w-[420px]">
            {capabilities.map((item, itemIndex) => {
              const Icon = item.icon;
              const on = itemIndex === index;
              return (
                <li key={item.n} className="border-t border-white/15">
                  <button
                    type="button"
                    aria-current={on ? "true" : undefined}
                    onClick={() => setIndex(itemIndex)}
                    className="flex w-full min-w-0 items-center gap-3 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="w-7 shrink-0 text-[12px] tracking-[0.14em] text-accent">{item.n}</span>
                    <span className={cn("min-w-0 flex-1 truncate text-[15px]", on ? "text-paper" : "text-white/55")}>{item.label}</span>
                    <Icon aria-hidden size={16} strokeWidth={1.6} className={on ? "text-accent" : "text-white/55"} />
                  </button>
                  <div className="relative h-px bg-white/15" aria-hidden>
                    <div key={on ? item.n : "off"} className={cn("absolute inset-y-0 left-0 w-full bg-accent", on ? "fs-auth-bar" : "origin-left scale-x-0")} />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <div className="flex h-[170px] shrink-0 flex-col justify-between px-6 pb-8 pt-7 min-[900px]:hidden">
        <Link href="/" className={`flex min-w-0 items-center gap-3 ${wordmark} text-[22px]`}>
          <Mark className="h-8 w-8 shrink-0" />
          <span className="truncate">Foliostead</span>
        </Link>
        <p className="flex min-w-0 items-baseline gap-3 text-[14px] text-paper">
          <span className="shrink-0 tracking-[0.14em] text-accent">{active.n}</span>
          <span key={active.n} className="fs-auth-in min-w-0 truncate">
            {active.label}
          </span>
        </p>
        <div className="relative h-px bg-white/20" aria-hidden>
          <div key={active.n} className="fs-auth-bar absolute inset-y-0 left-0 w-full bg-accent" />
        </div>
      </div>
    </>
  );
}
