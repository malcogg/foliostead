"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { createPortal } from "react-dom";

type ToastApi = (message: string) => void;

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  const show = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && typeof document !== "undefined"
        ? createPortal(
            <div
              id="fs-toast"
              data-testid="toast"
              data-id={String(toast.id)}
              role="status"
              className="fs-toast show fixed bottom-[22px] right-[22px] z-[45] flex items-center gap-2.5 rounded-pop bg-ink px-4 py-3 text-[13.5px] text-white shadow-toast motion-reduce:transition-none"
            >
              {toast.message}
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast must be used inside ToastProvider");
  return show;
}
