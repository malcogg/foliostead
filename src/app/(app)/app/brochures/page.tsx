import type { Metadata } from "next";
import { Suspense } from "react";
import { BrochuresEmpty } from "@/components/app/brochures-empty";
import { BrochuresList } from "@/components/app/brochures-list";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Brochures · Foliostead",
};

export default function BrochuresPage(props: PageProps<"/app/brochures">) {
  return (
    <>
      <PageHeader title="Brochures" />
      <main className={mainClass}>
        <MobileTitle title="Brochures" />
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <BrochuresBody searchParams={props.searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function BrochuresBody({
  searchParams,
}: {
  searchParams: PageProps<"/app/brochures">["searchParams"];
}) {
  const params = await searchParams;
  const state = params.state;
  const empty = state === "empty" || (Array.isArray(state) && state.includes("empty"));
  return empty ? <BrochuresEmpty /> : <BrochuresList />;
}
