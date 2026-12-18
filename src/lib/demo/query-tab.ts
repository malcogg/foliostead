"use client";

import { useSyncExternalStore } from "react";

const buckets = new Map<string, Set<() => void>>();

function bucket(key: string) {
  let set = buckets.get(key);
  if (!set) {
    set = new Set();
    buckets.set(key, set);
  }
  return set;
}

function readTab<T extends string>(allowed: readonly T[], fallback: T): T {
  const value = new URLSearchParams(window.location.search).get("tab");
  for (const item of allowed) if (item === value) return item;
  return fallback;
}

/** Server HTML uses `fallback`. The query is read on the client, without a Suspense skeleton. */
export function useQueryTab<T extends string>(allowed: readonly T[], fallback: T) {
  const key = allowed.join("|");
  const tab = useSyncExternalStore(
    (onStoreChange) => {
      const set = bucket(key);
      set.add(onStoreChange);
      window.addEventListener("popstate", onStoreChange);
      return () => {
        set.delete(onStoreChange);
        window.removeEventListener("popstate", onStoreChange);
      };
    },
    () => readTab(allowed, fallback),
    () => fallback,
  );

  function replace(path: string, next: T) {
    const url = next === fallback ? path : `${path}?tab=${next}`;
    window.history.replaceState(null, "", url);
    bucket(key).forEach((listener) => listener());
  }

  return [tab, replace] as const;
}
