import { JsonLd } from "@/lib/json-ld";
import type { PublicAgentPage, PublicBrochureCard, PublicCompanyPage } from "@/lib/public-pages";

function BrochureList({ books }: { books: PublicBrochureCard[] }) {
  if (!books.length) {
    return <p className="mt-6 text-[14px] text-muted">No published brochures yet.</p>;
  }
  return (
    <ul className="mt-6 grid gap-3">
      {books.map((book) => (
        <li key={book.id}>
          <a href={book.href} className="flex items-center gap-3 rounded-card border border-line bg-white p-3 text-ink no-underline">
            {book.photo ? <img src={book.photo} alt="" className="h-16 w-20 rounded-[8px] object-cover" /> : <span className="h-16 w-20 rounded-[8px] bg-paper-2" />}
            <span className="min-w-0 flex-1">
              <b className="block truncate">{book.address || "Brochure"}</b>
              <span className="text-[13px] text-muted">{[book.city, book.price].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="text-[13px] font-semibold">View brochure →</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function PublicCompanyView({ page, preview = false }: { page: PublicCompanyPage; preview?: boolean }) {
  return (
    <main className="mx-auto min-h-dvh max-w-[880px] bg-paper px-5 py-10 font-dm text-ink">
      {preview ? null : (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: page.name,
            url: `https://www.foliostead.app/c/${page.slug}`,
            ...(page.about ? { description: page.about } : {}),
          }}
        />
      )}
      <div className="flex items-center gap-3">
        {page.logoSrc ? <img src={page.logoSrc} alt="" className="h-10 w-auto" /> : null}
        <h1 className="font-serif text-[32px] font-[350]">{page.name}</h1>
      </div>
      {page.tagline ? <p className="mt-3 text-[18px]">{page.tagline}</p> : null}
      {page.about ? <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{page.about}</p> : null}
      {page.highlights.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {page.highlights.map((item) => (
            <li key={item} className="rounded-full bg-paper-2 px-3 py-1 text-[12.5px] font-semibold">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2 text-[13px]">
        {page.phone ? (
          <a href={`tel:${page.phone}`} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline">
            {page.phone}
          </a>
        ) : null}
        {page.email ? (
          <a href={`mailto:${page.email}`} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline">
            {page.email}
          </a>
        ) : null}
        {page.website ? (
          <a href={page.website} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline" rel="noreferrer">
            Website
          </a>
        ) : null}
      </div>
      <BrochureList books={page.brochures} />
      <p className="mt-10 text-[12px] text-muted">Published with Foliostead</p>
    </main>
  );
}

export function PublicAgentView({
  page,
  preview = false,
  companyHref,
}: {
  page: PublicAgentPage;
  preview?: boolean;
  companyHref?: string;
}) {
  const companyLink = companyHref || (page.companySlug ? `/c/${page.companySlug}` : "");
  return (
    <main className="mx-auto min-h-dvh max-w-[880px] bg-paper px-5 py-10 font-dm text-ink">
      {preview ? null : (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: page.name,
            url: `https://www.foliostead.app/c/${page.companySlug}/${page.agentSlug}`,
            ...(page.bio ? { description: page.bio } : {}),
          }}
        />
      )}
      {page.bannerSrc ? <img src={page.bannerSrc} alt="" className="mb-6 h-40 w-full rounded-card object-cover" /> : null}
      <div className="flex items-end gap-4">
        {page.photoSrc ? (
          <img src={page.photoSrc} alt="" className="size-[84px] rounded-full object-cover" />
        ) : (
          <span className="grid size-[84px] place-items-center rounded-full bg-ink text-[22px] font-semibold text-white">
            {page.name.slice(0, 1)}
          </span>
        )}
        <div>
          <h1 className="font-serif text-[32px] font-[350]">{page.name}</h1>
          <p className="text-[14px] text-muted">{[page.title, page.companyName].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {page.headline ? <p className="mt-4 text-[18px]">{page.headline}</p> : null}
      {page.bio ? <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{page.bio}</p> : null}
      <div className="mt-5 flex flex-wrap gap-2 text-[13px]">
        {page.phone ? (
          <a href={`tel:${page.phone}`} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline">
            {page.phone}
          </a>
        ) : null}
        {page.email ? (
          <a href={`mailto:${page.email}`} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline">
            {page.email}
          </a>
        ) : null}
        {page.instagram ? (
          <a href={page.instagram} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline" rel="noreferrer">
            Instagram
          </a>
        ) : null}
        {page.linkedin ? (
          <a href={page.linkedin} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline" rel="noreferrer">
            LinkedIn
          </a>
        ) : null}
        {companyLink ? (
          <a href={companyLink} className="rounded-full border border-line bg-white px-3 py-1.5 no-underline">
            Company Page
          </a>
        ) : null}
      </div>
      <BrochureList books={page.brochures} />
      <p className="mt-10 text-[12px] text-muted">Published with Foliostead</p>
    </main>
  );
}
