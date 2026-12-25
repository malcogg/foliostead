import { auth } from "@clerk/nextjs/server";
import { clerkConfigured } from "@/lib/payments";

export async function GET() {
  if (!clerkConfigured()) {
    return Response.json({ signedIn: false }, { headers: { "cache-control": "no-store" } });
  }
  const { userId } = await auth();
  return Response.json({ signedIn: Boolean(userId) }, { headers: { "cache-control": "no-store" } });
}
