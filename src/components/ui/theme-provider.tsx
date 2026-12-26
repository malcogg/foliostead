"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { THEME_KEY, resolveTheme, type ThemeName } from "@/lib/theme";

type ThemeContextValue = {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function applyTheme(theme: ThemeName) {
  document.documentElement.setAttribute("data-theme", theme);
}

function currentPathname() {
  if (typeof window === "undefined") return "/";
  return window.location.pathname;
}

function currentTheme(): ThemeName {
  if (typeof document === "undefined") return resolveTheme(null, "/");
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return resolveTheme(readSavedTheme(), currentPathname());
}

function syncFromLocation() {
  const next = resolveTheme(readSavedTheme(), currentPathname());
  applyTheme(next);
  emit();
}

function PathnameSync() {
  useEffect(() => {
    syncFromLocation();
    const onNav = () => syncFromLocation();
    window.addEventListener("popstate", onNav);
    const push = history.pushState.bind(history);
    const replace = history.replaceState.bind(history);
    history.pushState = (...args) => {
      push(...args);
      onNav();
    };
    history.replaceState = (...args) => {
      replace(...args);
      onNav();
    };
    return () => {
      window.removeEventListener("popstate", onNav);
      history.pushState = push;
      history.replaceState = replace;
    };
  }, []);
  return null;
}

function ThemeRoot({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => resolveTheme(null, "/"));

  const setTheme = useCallback((next: ThemeName) => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode can block storage. The page still switches for this visit.
    }
    applyTheme(next);
    emit();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return (
    <ThemeContext.Provider value={value}>
      <PathnameSync />
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const existing = useContext(ThemeContext);
  if (existing) return children;
  return <ThemeRoot>{children}</ThemeRoot>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme needs ThemeProvider");
  return value;
}
