import { SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthScreen, authAppearance } from "@/components/auth/auth-screen";
import { requestOrigin, safeAuthRedirect } from "@/lib/auth-redirect";
import { clerkConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Sign up · Foliostead",
};

function AuthLoading() {
  return <p className="text-[15px] text-muted">Signing you in.</p>;
}

export default function SignUpPage(props: PageProps<"/sign-up/[[...sign-up]]">) {
  return (
    <AuthScreen>
      {clerkConfigured() ? (
        <Suspense fallback={<AuthLoading />}>
          <SignUpGate params={props.params} searchParams={props.searchParams} />
        </Suspense>
      ) : (
        <p>{"Sign-up isn't connected yet."}</p>
      )}
    </AuthScreen>
  );
}

async function SignUpGate({
  params,
  searchParams,
}: Pick<PageProps<"/sign-up/[[...sign-up]]">, "params" | "searchParams">) {
  const slug = (await params)["sign-up"];
  const callback = slug?.[0] === "sso-callback";
  if (!callback) {
    const { userId } = await auth();
    if (userId) {
      const query = await searchParams;
      redirect(safeAuthRedirect(query.redirect_url, requestOrigin(await headers())));
    }
  }
  return (
    <SignUp
      routing="path"
      path="/sign-up"
      signInUrl="/sign-in"
      fallbackRedirectUrl="/app/brochures"
      appearance={authAppearance}
    />
  );
}
