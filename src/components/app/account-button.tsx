"use client";

import { Show, UserButton, useUser } from "@clerk/nextjs";
import { Suspense } from "react";

function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span className="grid size-7 place-items-center rounded-full bg-[var(--studio-solid-bg)] text-[11px] font-semibold text-[var(--studio-solid-ink)]">
      {letters || "A"}
    </span>
  );
}

function AccountFace() {
  const { user } = useUser();
  const name = user?.fullName || user?.firstName || user?.username || "Account";
  if (user?.imageUrl) {
    return (
      <span className="inline-flex h-7 items-center">
        <UserButton />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <Initials name={name} />
      <UserButton />
    </span>
  );
}

/** Signed-in account control. Clerk photo when set, initials when it is not. */
export function AccountButton() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  return (
    <Suspense fallback={null}>
      <Show when="signed-in">
        <AccountFace />
      </Show>
    </Suspense>
  );
}
