"use client";

import { ThemeProvider } from "./theme-provider";
import { ToastProvider } from "./toast";
import { TooltipProvider } from "./tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <TooltipProvider>{children}</TooltipProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
