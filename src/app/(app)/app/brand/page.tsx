import type { Metadata } from "next";
import { BrandKitEditor, BrandSaveButton } from "@/components/app/brand-kit-editor";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";

export const metadata: Metadata = {
  title: "Brand kit · Foliostead",
};

export default function BrandPage() {
  return (
    <>
      <PageHeader title="Brand kit" action={<BrandSaveButton />} />
      <main className={mainClass}>
        <MobileTitle title="Brand kit" action={<BrandSaveButton />} />
        <BrandKitEditor />
      </main>
    </>
  );
}
