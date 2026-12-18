import type { Metadata } from "next";
import { LeadsView } from "@/components/app/leads-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";

export const metadata: Metadata = {
  title: "Leads · Foliostead",
};

export default function LeadsPage() {
  return (
    <>
      <PageHeader title="Leads" />
      <main className={mainClass}>
        <MobileTitle title="Leads" />
        <LeadsView />
      </main>
    </>
  );
}
