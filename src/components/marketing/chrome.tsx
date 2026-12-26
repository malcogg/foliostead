"use client";

import Link from "next/link";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { useToast } from "@/components/ui/toast";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";
import { marketingType } from "./fonts";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-[9px] text-[16px] font-bold leading-none text-ink no-underline">
      <span
        aria-hidden
        className="relative inline-block h-[22px] w-5 rounded-[5px] bg-ink before:absolute before:top-[5px] before:right-[5px] before:left-[5px] before:h-[3px] before:bg-accent before:shadow-[0_5px_0_#fff,0_10px_0_#fff] before:content-['']"
      />
      Foliostead
    </Link>
  );
}

const btn =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong bg-white px-[18px] text-[14px] font-semibold whitespace-nowrap text-ink no-underline";

export function buttonClass(kind: "light" | "dark" = "light", small = false) {
  return cn(btn, small && "h-8 px-[13px] text-[13px]", kind === "dark" && "border-ink bg-ink text-white");
}

export function SoonButton({
  children,
  message,
  kind = "light",
  small = false,
  className,
}: {
  children: React.ReactNode;
  message: string;
  kind?: "light" | "dark";
  small?: boolean;
  className?: string;
}) {
  const show = useToast();
  return (
    <button type="button" className={cn(buttonClass(kind, small), className)} onClick={() => show(message)}>
      {children}
    </button>
  );
}

export function InfoButton({ label }: { label: string }) {
  const [on, setOn] = useState(false);
  return (
    <IconButton
      label={label}
      pressed={on}
      className="size-5 rounded-full text-muted hover:bg-paper-2 hover:text-ink"
      onClick={() => setOn((value) => !value)}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7.5v.01" />
      </svg>
    </IconButton>
  );
}

export function Check() {
  return (
    <svg className="shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

const links = [
  { href: "/#tour", label: "Tour" },
  { href: "/#demos", label: "Demos" },
  { href: "/capture-guide", label: "Capture guide" },
  { href: "/pricing", label: "Pricing" },
  { href: "/agents", label: "AI agents" },
  { href: "/#faq", label: "FAQ" },
];

export function MarketingNav({ current }: { current?: string }) {
  return (
    <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-7 px-8 max-[760px]:px-[18px]">
      <Logo />
      <div className="mx-auto flex gap-[22px] text-[14px] text-ink-soft max-[760px]:hidden">
        {links.map((link) =>
          link.href === current ? (
            <span key={link.href}>{link.label}</span>
          ) : (
            <a key={link.href} href={link.href} className="no-underline">
              {link.label}
            </a>
          ),
        )}
      </div>
      <ThemeToggle />
      <Link href="/sign-in" className={buttonClass("light", true)}>
        Sign in
      </Link>
      <Link href="/sign-up" className={buttonClass("dark", true)}>
        Start free
      </Link>
    </div>
  );
}

export function MarketingFooter({ current }: { current?: string }) {
  const items = [
    ["/capture-guide", "Capture guide"],
    ["/pricing", "Pricing"],
    ["/agents", "AI agents"],
  ] as const;
  return (
    <footer className={cn(marketingType, "border-t border-line bg-paper px-8 py-8 text-[13px] text-muted")}>
      <div className="mx-auto flex max-w-[1180px] flex-wrap justify-between gap-3">
        <span>Foliostead</span>
        <span>
          {items.map(([href, label], index) => (
            <span key={href}>
              {index > 0 ? " · " : null}
              {href === current ? <span className="underline">{label}</span> : <a href={href} className="underline">{label}</a>}
            </span>
          ))}
        </span>
      </div>
    </footer>
  );
}

export function MarketingScreen({ children, current }: { children: React.ReactNode; current?: string }) {
  return (
    <div id="screen" className={cn(marketingType, "bg-paper text-[15px] leading-[1.5] text-ink")}>
      <MarketingNav current={current} />
      {children}
    </div>
  );
}
