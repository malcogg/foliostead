"use client";

import { useEffect, useRef } from "react";
import { startWalk } from "./engine";
import "./walk.css";

export default function WalkViewer({ room }: { room?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    void startWalk(root, room).then((stop) => {
      if (cancelled) stop();
      else dispose = stop;
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [room]);

  return <div ref={rootRef} className="walk-root" />;
}
