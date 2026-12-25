import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { getSql } from "@/lib/db";
import { isPublicSlug, readPublicAgent, readPublicCompany } from "@/lib/public-pages";

type ProxyHandler = (request: NextRequest, event: NextFetchEvent) => Response | Promise<Response>;

let clerkProxy: ProxyHandler | null = null;

function appPath(pathname: string) {
  return pathname === "/app" || pathname.startsWith("/app/");
}

function draftPath(pathname: string) {
  return pathname.startsWith("/new/");
}

const DRAFT_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Invalid editor ids 404 before the streamed shell, so Postgres never sees a bad uuid. */
function invalidEditorId(pathname: string) {
  const match = pathname.match(/^\/app\/brochures\/([^/]+)\/(?:edit|flipbook|pdf)\/?$/);
  if (!match) return false;
  const id = match[1];
  return id !== "local" && !DRAFT_UUID.test(id);
}

/** Unknown or unpublished /c/ pages 404 before the streamed shell, so the status is 404. */
async function missingPublicPage(pathname: string) {
  const match = pathname.match(/^\/c\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (!match) return false;
  let slug = "";
  let agent = "";
  try {
    slug = decodeURIComponent(match[1] ?? "");
    agent = match[2] ? decodeURIComponent(match[2]) : "";
  } catch {
    return true;
  }
  if (!isPublicSlug(slug) || (agent && !isPublicSlug(agent))) return true;
  const sql = getSql();
  if (!sql) return true;
  if (agent) return !(await readPublicAgent(sql, slug, agent));
  return !(await readPublicCompany(sql, slug));
}

/**
 * Next.js 16 proxy. With Clerk keys missing, every request continues and /app stays the sample shell.
 * With keys set, a signed-out visit to /app goes to /sign-in. Public pages and the Stripe webhook stay open.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  if (invalidEditorId(request.nextUrl.pathname)) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (await missingPublicPage(request.nextUrl.pathname)) {
    return new NextResponse("Not found", { status: 404 });
  }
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
