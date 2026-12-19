"use client";

import { useToast } from "@/components/ui/toast";

export function SampleBookButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const toast = useToast();

  async function open() {
    try {
      const response = await fetch("/api/flipbook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "ls3d" }),
      });
      const body = (await response.json()) as { path?: string };
      if (!response.ok || !body.path) {
        toast("The sample book could not open.");
        return;
      }
      window.location.assign(body.path);
    } catch {
      toast("The sample book could not open.");
    }
  }

  return (
    <button type="button" className={className} onClick={() => void open()}>
      {children}
    </button>
  );
}
