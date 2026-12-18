import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Sign up · Foliostead",
};

export default function SignUpPage() {
  if (!clerkConfigured()) {
    return (
      <main className="grid min-h-screen place-items-center bg-paper px-6 font-dm text-ink">
        <p>{"Sign-up isn't connected yet."}</p>
      </main>
    );
  }
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-6 py-16">
      <Suspense fallback={null}>
        <SignUp />
      </Suspense>
    </main>
  );
}
