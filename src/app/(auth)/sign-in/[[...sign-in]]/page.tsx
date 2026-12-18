import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen, authAppearance } from "@/components/auth/auth-screen";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Sign in · Foliostead",
};

export default function SignInPage() {
  return (
    <AuthScreen>
      {clerkConfigured() ? (
        <Suspense fallback={null}>
          <SignIn appearance={authAppearance} />
        </Suspense>
      ) : (
        <p>{"Sign-in isn't connected yet."}</p>
      )}
    </AuthScreen>
  );
}
