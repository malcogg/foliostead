"use client";

import { useSyncExternalStore } from "react";
import { BrochuresEmpty } from "./brochures-empty";
import { BrochuresList } from "./brochures-list";

function emptyNow() {
  return new URLSearchParams(window.location.search).get("state") === "empty";
}

/** The filled list is prerendered. `?state=empty` is read from the URL on the client. */
export function BrochuresPageBody() {
  const empty = useSyncExternalStore(() => () => {}, emptyNow, () => false);
  return empty ? <BrochuresEmpty /> : <BrochuresList />;
}
