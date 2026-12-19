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
          "max-[760px]:inset-x-0 max-[760px]:bottom-0 max-[760px]:top-auto max-[760px]:flex max-[760px]:max-h-[min(92dvh,100dvh)] max-[760px]:w-full max-[760px]:flex-col max-[760px]:rounded-t-[24px] max-[760px]:p-0",
          "min-[761px]:left-1/2 min-[761px]:top-1/2 min-[761px]:w-[440px] min-[761px]:max-w-[calc(100vw-32px)] min-[761px]:-translate-x-1/2 min-[761px]:-translate-y-1/2 min-[761px]:rounded-dialog min-[761px]:p-[26px] min-[761px]:shadow-[0_30px_80px_rgba(0,0,0,0.3)]",
          className,
        )}
        {...props}
      >
        <div className="max-[760px]:min-h-0 max-[760px]:flex-1 max-[760px]:overflow-y-auto max-[760px]:px-5 max-[760px]:pb-[max(1.5rem,env(safe-area-inset-bottom))] max-[760px]:pt-5">
          {children}
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
