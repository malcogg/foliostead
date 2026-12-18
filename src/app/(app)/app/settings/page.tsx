import type { Metadata } from "next";
import { SettingsView } from "@/components/app/settings-view";
import { mainClass, MobileTitle, PageHeader } from "@/components/app/chrome";

export const metadata: Metadata = {
  title: "Settings · Foliostead",
};

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings and team" />
      <main className={mainClass}>
        <MobileTitle title="Settings and team" />
        <SettingsView />
      </main>
    </>
  );
}
