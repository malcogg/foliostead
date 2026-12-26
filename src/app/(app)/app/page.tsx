import { auth } from "@clerk/nextjs/server";
import { permanentRedirect, redirect } from "next/navigation";
import { getSql } from "@/lib/db";
import { clerkConfigured } from "@/lib/payments";
import { listBrochures } from "@/lib/tenant";

export default async function AppIndex() {
  if (!clerkConfigured()) permanentRedirect("/app/brochures");
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const sql = getSql();
  if (sql) {
    try {
      const books = await listBrochures(sql, userId);
      if (books.length === 0) redirect("/app/new");
    } catch {
      redirect("/app/new");
    }
  }
  redirect("/app/brochures");
}
