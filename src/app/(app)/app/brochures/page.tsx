import type { Metadata } from "next";
import { BrochuresPageBody } from "@/components/app/brochures-page-body";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";

export const metadata: Metadata = {
  title: "Brochures · Foliostead",
};

export default function BrochuresPage() {
  return (
    <>
      <PageHeader title="Brochures" />
      <main className={mainClass}>
        <MobileTitle title="Brochures" />
        <BrochuresPageBody />
      </main>
    </>
  );
}
