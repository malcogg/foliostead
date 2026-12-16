import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const pill = cva(
  "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-[9px] text-[12px] font-semibold",
  {
    variants: {
      tone: {
        neutral: "bg-paper-2 text-ink-soft",
        ok: "bg-ok-soft text-ok",
        warn: "bg-warn-soft text-warn",
        err: "bg-err-soft text-err",
        accent: "bg-accent-soft text-accent-ink",
        on: "bg-ink text-white",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

type PillProps = React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof pill>;

export function Pill({ tone, className, ...props }: PillProps) {
  return <span className={cn(pill({ tone }), className)} {...props} />;
}
