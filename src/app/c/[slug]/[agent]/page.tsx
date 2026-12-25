import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PublicAgentView } from "@/components/public/public-profile";
import { getSql } from "@/lib/db";
import { readPublicAgent } from "@/lib/public-pages";

export const metadata: Metadata = {
  title: "Agent Page · Foliostead",
};

export default function AgentPublicPage({ params }: { params: Promise<{ slug: string; agent: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading Agent Page</p>}>
      <AgentBody params={params} />
    </Suspense>
  );
}

async function AgentBody({ params }: { params: Promise<{ slug: string; agent: string }> }) {
  const { slug, agent } = await params;
  const sql = getSql();
  if (!sql) notFound();
  const page = await readPublicAgent(sql, slug, agent);
  if (!page) notFound();
  return <PublicAgentView page={page} />;
}
