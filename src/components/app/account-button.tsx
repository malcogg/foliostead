import { Show, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";

/** Signed-in account control. The server auth read inside Show stays behind Suspense. */
export function AccountButton() {
  return (
    <Suspense fallback={null}>
      <Show when="signed-in">
        <span className="inline-flex h-7 items-center">
          <UserButton />
        </span>
      </Show>
    </Suspense>
  );
}
