import type { Metadata } from "next";
import { Suspense } from "react";
import { WalkClient } from "./walk-client";

export const metadata: Metadata = {
  title: "Jupiter by the Sea · 3D walkthrough",
  description: "AI-generated 3D from listing photos — layout may differ.",
};

export default function WalkPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="walk-root" style={{ display: "grid", placeItems: "center", color: "#fff", background: "#0b1a26" }}>
          Loading 3D walkthrough
        </div>
      }
    >
      <WalkBody searchParams={searchParams} />
    </Suspense>
  );
}

async function WalkBody({
  searchParams,
}: {
  searchParams: Promise<{ room?: string | string[] }>;
}) {
  const query = await searchParams;
  const room = typeof query.room === "string" ? query.room : undefined;
  return <WalkClient room={room} />;
}
