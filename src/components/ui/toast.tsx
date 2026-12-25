"use client";

import { usePathname } from "next/navigation";
import { Suspense, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type ToastItem = { id: number; message: string };
type ToastApi = (message: string) => void;

const ToastContext = createContext<ToastApi | null>(null);
const TOAST_MS = 3500;

let routeKey = "";
const routeListeners = new Set<() => void>();

function subscribeRoute(listener: () => void) {
  routeListeners.add(listener);
  return () => {
    routeListeners.delete(listener);
  };
}

function readRoute() {
  return routeKey;
}

function PathSync() {
  const pathname = usePathname();
  useEffect(() => {
    if (routeKey === pathname) return;
    routeKey = pathname;
    for (const listener of routeListeners) listener();
  }, [pathname]);
  return null;
}

function ToastStack({ children }: { children: React.ReactNode }) {
  const route = useSyncExternalStoreSafe();
  const [bucket, setBucket] = useState<{ route: string; toasts: ToastItem[] }>({ route, toasts: [] });
  if (bucket.route !== route) setBucket({ route, toasts: [] });
  const toasts = bucket.route === route ? bucket.toasts : [];
  const timers = useRef(new Map<number, number>());
  const paused = useRef(new Set<number>());

  const clearTimer = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const dismiss = useCallback(
    (id: number) => {
      clearTimer(id);
      paused.current.delete(id);
      setBucket((current) => ({ ...current, toasts: current.toasts.filter((toast) => toast.id !== id) }));
    },
    [clearTimer],
  );

  const arm = useCallback(
    (id: number) => {
      clearTimer(id);
      const timer = window.setTimeout(() => {
        if (paused.current.has(id)) return;
        dismiss(id);
      }, TOAST_MS);
      timers.current.set(id, timer);
    },
    [clearTimer, dismiss],
  );

  const show = useCallback(
    (message: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setBucket((current) => ({ ...current, toasts: [...current.toasts.slice(-3), { id, message }] }));
      arm(id);
    },
    [arm],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) window.clearTimeout(timer);
      pending.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toasts.length && typeof document !== "undefined"
        ? createPortal(
            <div className="pointer-events-none fixed bottom-[22px] right-[22px] z-[45] flex w-[min(360px,calc(100vw-32px))] flex-col-reverse gap-2">
              {toasts.map((toast, index) => (
                <button
                  key={toast.id}
                  type="button"
                  id={index === toasts.length - 1 ? "fs-toast" : undefined}
                  data-testid={index === toasts.length - 1 ? "toast" : "toast-peek"}
                  data-id={String(toast.id)}
                  role="status"
                  className="fs-toast show pointer-events-auto flex items-center gap-2.5 rounded-pop bg-ink px-4 py-3 text-left text-[13.5px] text-white shadow-toast motion-reduce:transition-none"
                  style={{
                    transform: `translateY(${(toasts.length - 1 - index) * -6}px) scale(${1 - (toasts.length - 1 - index) * 0.03})`,
                  }}
                  onMouseEnter={() => {
                    paused.current.add(toast.id);
                    clearTimer(toast.id);
                  }}
                  onMouseLeave={() => {
                    paused.current.delete(toast.id);
                    arm(toast.id);
                  }}
                  onClick={() => dismiss(toast.id)}
                >
                  {toast.message}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

function useSyncExternalStoreSafe() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => subscribeRoute(() => setRoute(readRoute())), []);
  return route;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <ToastStack>
      {children}
      <Suspense fallback={null}>
        <PathSync />
      </Suspense>
    </ToastStack>
  );
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast must be used inside ToastProvider");
  return show;
}
