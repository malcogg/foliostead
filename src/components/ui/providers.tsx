"use client";

import { ToastProvider } from "./toast";
import { TooltipProvider } from "./tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <TooltipProvider>{children}</TooltipProvider>
    </ToastProvider>
  );
}
