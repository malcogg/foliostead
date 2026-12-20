"use client";

import dynamic from "next/dynamic";
import "@/components/viewer/walk/walk.css";

const WalkViewer = dynamic(() => import("@/components/viewer/walk/WalkViewer"), {
  ssr: false,
  loading: () => (
    <div className="walk-root" style={{ display: "grid", placeItems: "center", color: "#fff" }}>
      Loading 3D walkthrough
    </div>
  ),
});

export function WalkClient({ room }: { room?: string }) {
  return <WalkViewer room={room} />;
}
