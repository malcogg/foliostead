import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";

export function appButtonClass(kind: "light" | "dark" | "accent" = "light", size: "sm" | "md" | "lg" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border font-semibold",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    kind === "light" && "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--studio-text)]",
    kind === "dark" && "border-transparent bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]",
    kind === "accent" && "border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[#111111]",
    size === "sm" && "h-8 px-[13px] text-[13px]",
    size === "md" && "h-10 px-[18px] text-[14px]",
    size === "lg" && "h-[50px] px-[26px] text-[15.5px]",
  );
}

export const mainClass = "flex-1 px-7 py-7 max-[768px]:px-4 max-[768px]:pb-10 max-[768px]:pt-5";

const titleClass =
  "font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]";

export function PageHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 hidden h-14 items-center gap-3 border-b border-line bg-paper px-7 min-[769px]:flex">
      <b className="text-[15px]">{title}</b>
      <span className="flex-1" />
      <ThemeToggle />
      {action}
    </header>
  );
}

export function MobileTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-2 min-[769px]:hidden">
      <h2 className={titleClass}>{title}</h2>
      {action ? <span className="ml-auto">{action}</span> : null}
    </div>
  );
}
