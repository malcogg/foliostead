import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen, authAppearance } from "@/components/auth/auth-screen";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Sign up · Foliostead",
};

export default function SignUpPage() {
  return (
    <AuthScreen>
      {clerkConfigured() ? (
        <Suspense fallback={null}>
          <SignUp appearance={authAppearance} />
        </Suspense>
      ) : (
        <p>{"Sign-up isn't connected yet."}</p>
      )}
    </AuthScreen>
  );
}
