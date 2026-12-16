import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { KitGallery } from "./kit-gallery";

export default function KitPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper p-7">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-6 h-40 w-full" />
        </div>
      }
    >
      <KitGate />
    </Suspense>
  );
}

async function KitGate() {
  // Read the request environment. Vercel production 404s. CI and local
  // `next start` leave VERCEL_ENV unset, so the gallery stays available.
  await connection();
  if (process.env.VERCEL_ENV === "production") notFound();
  return <KitGallery />;
}
