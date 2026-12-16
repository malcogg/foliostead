import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "fs-skel animate-pulse rounded-[8px] bg-paper-2 motion-reduce:animate-none",
        className,
      )}
    />
  );
}
