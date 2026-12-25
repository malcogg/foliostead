import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PublicCompanyView } from "@/components/public/public-profile";
import { getSql } from "@/lib/db";
import { readPublicCompany } from "@/lib/public-pages";

export const metadata: Metadata = {
  title: "Company Page · Foliostead",
};

export default function CompanyPublicPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className="p-6 text-[13px] text-muted">Loading Company Page</p>}>
      <CompanyBody params={params} />
    </Suspense>
  );
}

async function CompanyBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sql = getSql();
  if (!sql) notFound();
  const page = await readPublicCompany(sql, slug);
  if (!page) notFound();
  return <PublicCompanyView page={page} />;
}
