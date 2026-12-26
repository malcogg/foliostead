"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { FolioComposer } from "@/components/app/folio-composer";
import { appButtonClass } from "@/components/app/chrome";
import { SampleBookButton } from "@/components/intake/sample-book-button";

export function BrochuresEmpty({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div data-app-ready="true" className="flex flex-col gap-4">
      {signedIn ? <FolioComposer action="Create brochure" /> : null}
      <div className="rounded-card border border-line bg-card px-10 py-10 text-center max-[760px]:px-5">
        <h2 className="mt-3 font-serif text-[28px] font-[350] leading-[1.15] tracking-[-0.015em] max-[760px]:text-[23px]">
          {signedIn ? "Create your first brochure" : "Make your first brochure"}
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/app/new" className={appButtonClass("accent", "lg")}>
            <Plus aria-hidden size={16} strokeWidth={1.8} />
            {signedIn ? "Create your first brochure" : "New brochure"}
          </Link>
          {signedIn ? null : (
            <SampleBookButton className={appButtonClass("light", "lg")}>Try the sample</SampleBookButton>
          )}
        </div>
      </div>
    </div>
  );
}
