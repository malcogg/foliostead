"use client";

import { useEffect, useState } from "react";
import { BrochuresEmpty } from "./brochures-empty";
import { BrochuresList } from "./brochures-list";

/** The filled list is the prerendered page. `?state=empty` swaps in after load. */
export function BrochuresPageBody() {
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    setEmpty(new URLSearchParams(window.location.search).get("state") === "empty");
  }, []);

  return empty ? <BrochuresEmpty /> : <BrochuresList />;
}
