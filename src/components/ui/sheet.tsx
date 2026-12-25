"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/cn";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;

/** Desktop card, phone bottom sheet. */
export function SheetContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-ink/45" />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-40 bg-panel outline-none",
          "max-[768px]:inset-x-0 max-[768px]:bottom-0 max-[768px]:top-auto max-[768px]:flex max-[768px]:max-h-[min(92dvh,100dvh)] max-[768px]:w-full max-[768px]:flex-col max-[768px]:rounded-t-[24px] max-[768px]:p-0",
          "min-[769px]:left-1/2 min-[769px]:top-1/2 min-[769px]:w-[440px] min-[769px]:max-w-[calc(100vw-32px)] min-[769px]:-translate-x-1/2 min-[769px]:-translate-y-1/2 min-[769px]:rounded-dialog min-[769px]:p-[26px] min-[769px]:shadow-[0_30px_80px_rgba(0,0,0,0.3)]",
          className,
        )}
        {...props}
      >
        <div className="max-[768px]:min-h-0 max-[768px]:flex-1 max-[768px]:overflow-y-auto max-[768px]:px-5 max-[768px]:pb-[max(1.5rem,env(safe-area-inset-bottom))] max-[768px]:pt-5">
          {children}
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
