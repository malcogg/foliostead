import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

type ProxyHandler = (request: NextRequest, event: NextFetchEvent) => Response | Promise<Response>;

let clerkProxy: ProxyHandler | null = null;

function appPath(pathname: string) {
  return pathname === "/app" || pathname.startsWith("/app/");
}

function draftPath(pathname: string) {
  return pathname.startsWith("/new/");
}

/**
 * Next.js 16 proxy. With Clerk keys missing, every request continues and /app stays the sample shell.
 * With keys set, a signed-out visit to /app goes to /sign-in. Public pages and the Stripe webhook stay open.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return NextResponse.next();
  }
  if (!clerkProxy) {
    const { clerkMiddleware } = await import("@clerk/nextjs/server");
    clerkProxy = clerkMiddleware(async (auth, req) => {
      if (appPath(req.nextUrl.pathname) || draftPath(req.nextUrl.pathname)) await auth.protect();
    }) as ProxyHandler;
  }
  return clerkProxy(request, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
