import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthScreen, authAppearance } from "@/components/auth/auth-screen";
import { requestOrigin, safeAuthRedirect } from "@/lib/auth-redirect";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Sign in · Foliostead",
};

function AuthLoading() {
  return <p className="text-[15px] text-muted">Signing you in.</p>;
}

export default function SignInPage(props: PageProps<"/sign-in/[[...sign-in]]">) {
  return (
    <AuthScreen>
      {clerkConfigured() ? (
        <Suspense fallback={<AuthLoading />}>
          <SignInGate params={props.params} searchParams={props.searchParams} />
        </Suspense>
      ) : (
        <p>{"Sign-in isn't connected yet."}</p>
      )}
    </AuthScreen>
  );
}

async function SignInGate({
  params,
  searchParams,
}: Pick<PageProps<"/sign-in/[[...sign-in]]">, "params" | "searchParams">) {
  const slug = (await params)["sign-in"];
  const callback = slug?.[0] === "sso-callback";
  if (!callback) {
    const { userId } = await auth();
    if (userId) {
      const query = await searchParams;
      redirect(safeAuthRedirect(query.redirect_url, requestOrigin(await headers())));
    }
  }
  return (
    <SignIn
      routing="path"
      path="/sign-in"
      signUpUrl="/sign-up"
      fallbackRedirectUrl="/app/brochures"
      appearance={authAppearance}
    />
  );
}
