import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Sign in · Foliostead",
};

export default function SignInPage() {
  if (!clerkConfigured()) {
    return (
      <main className="grid min-h-screen place-items-center bg-paper px-6 font-dm text-ink">
        <p>{"Sign-in isn't connected yet."}</p>
      </main>
    );
  }
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-6 py-16">
      <Suspense fallback={null}>
        <SignIn />
      </Suspense>
    </main>
  );
}
