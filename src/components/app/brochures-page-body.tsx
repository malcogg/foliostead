"use client";

import { useSyncExternalStore } from "react";
import { FolioComposer } from "./folio-composer";
import { PageDrop } from "./page-drop";
import { BrochuresEmpty } from "./brochures-empty";
import { BrochuresList } from "./brochures-list";

function emptyNow() {
  return new URLSearchParams(window.location.search).get("state") === "empty";
}

/** The filled list is prerendered. `?state=empty` is read from the URL on the client. */
export function BrochuresPageBody() {
  const empty = useSyncExternalStore(() => () => {}, emptyNow, () => false);
  return (
    <>
      <PageDrop />
      {empty ? (
        <BrochuresEmpty />
      ) : (
        <div className="flex flex-col gap-4">
          <FolioComposer />
          <BrochuresList />
        </div>
      )}
    </>
  );
}
