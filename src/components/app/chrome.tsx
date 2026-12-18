import { cn } from "@/lib/cn";
import { DemoPill } from "./demo-pill";

export function appButtonClass(kind: "light" | "dark" | "accent" = "light", size: "sm" | "md" | "lg" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border font-semibold",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    kind === "light" && "border-line-strong bg-white text-ink",
    kind === "dark" && "border-ink bg-ink text-white",
    kind === "accent" && "border-accent bg-accent text-white",
    size === "sm" && "h-8 px-[13px] text-[13px]",
    size === "md" && "h-10 px-[18px] text-[14px]",
    size === "lg" && "h-[50px] px-[26px] text-[15.5px]",
  );
}

export const mainClass = "flex-1 px-7 py-7 max-[760px]:px-4 max-[760px]:pb-10 max-[760px]:pt-5";

const titleClass =
  "font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]";

export function PageHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 hidden h-14 items-center gap-3 border-b border-line bg-paper px-7 min-[761px]:flex">
      <b className="text-[15px]">{title}</b>
      <DemoPill />
      <span className="flex-1" />
      {action}
    </header>
  );
}

export function MobileTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-2 min-[761px]:hidden">
      <h2 className={titleClass}>{title}</h2>
      <DemoPill />
      {action ? <span className="ml-auto">{action}</span> : null}
    </div>
  );
}
