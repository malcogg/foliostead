"use client";

import { Ellipsis, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SideScroll } from "@/components/app/side-scroll";
import { appButtonClass } from "@/components/app/chrome";
import { ShareModal } from "@/components/editor/share-modal";
import { IconButton } from "@/components/ui/icon-button";
import { Pill } from "@/components/ui/pill";
import { useToast } from "@/components/ui/toast";
import { sharePageUrl } from "@/lib/brochure-og";
import { cn } from "@/lib/cn";
import { sampleBrochure } from "@/lib/demo/fixtures";

const tabs = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "drafts", label: "Drafts" },
  { id: "archived", label: "Archived" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export type BrochureCard = {
  id: string;
  address: string;
  city: string;
  price: string;
  pages: number;
  status: "live" | "draft" | "archived";
  photo: string;
  flipSlug?: string | null;
};

const sampleBooks: BrochureCard[] = [sampleBrochure];

function editHref(id: string) {
  return id === "lake-shore-1008" ? "/app/brochures/local/edit" : `/app/brochures/${id}/edit`;
}

function statusLabel(status: BrochureCard["status"]) {
  if (status === "live") return "Live";
  if (status === "draft") return "Draft";
  return "Archived";
}

export function BrochuresList({ books = sampleBooks }: { books?: BrochureCard[] }) {
  const toast = useToast();
  const [tab, setTab] = useState<TabId>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shareBook, setShareBook] = useState<BrochureCard | null>(null);
  const shareUrl = shareBook?.flipSlug ? sharePageUrl(shareBook.flipSlug) : null;

  const counts = {
    all: books.length,
    live: books.filter((book) => book.status === "live").length,
    drafts: books.filter((book) => book.status === "draft").length,
    archived: books.filter((book) => book.status === "archived").length,
  };

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return books.filter((book) => {
      const statusOk = tab === "all" || (tab === "live" && book.status === "live") || (tab === "drafts" && book.status === "draft") || (tab === "archived" && book.status === "archived");
      if (!statusOk) return false;
      if (!needle) return true;
      return `${book.address} ${book.city} ${book.price}`.toLowerCase().includes(needle);
    });
  }, [books, query, tab]);

  function select(next: TabId) {
    if (next === tab) toast("Already selected");
    else setTab(next);
  }

  const emptyCopy = query.trim()
    ? "Nothing matches"
    : tab === "archived"
      ? "Nothing archived"
      : tab === "drafts"
        ? "Nothing in drafts"
        : "Nothing here";

  return (
    <div data-app-ready="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Brochure status" className="flex flex-wrap gap-1.5">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => select(item.id)}
              className={cn(
                "inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                tab === item.id && "bg-ink text-white",
              )}
            >
              {item.label} {counts[item.id]}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1">
          {searchOpen ? (
            <input
              type="search"
              aria-label="Search brochures"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search brochures"
              className="h-8 w-44 rounded-[10px] border border-line-strong bg-white px-3 text-[14px] font-medium outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          ) : null}
          <IconButton label="Search" pressed={searchOpen} onClick={() => setSearchOpen((open) => !open)}>
            <Search aria-hidden size={18} strokeWidth={1.8} />
          </IconButton>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 rounded-card border border-line bg-card px-5 py-6 text-center text-muted">{emptyCopy}</div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
            {visible.map((book) => (
              <article key={book.id} className="overflow-hidden rounded-card border border-line bg-card">
                <Link href={editHref(book.id)} className="block text-ink no-underline">
                  <div className="relative aspect-video">
                    {book.photo ? (
                      <img src={book.photo} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-paper-2" />
                    )}
                    <span className="absolute left-2.5 top-2.5">
                      <Pill tone={book.status === "live" ? "ok" : "neutral"}>{statusLabel(book.status)}</Pill>
                    </span>
                  </div>
                  <div className="px-3.5 py-3">
                    <b>{book.address}</b>
                    <div className="text-[12px] text-muted">
                      {[book.city, book.price, `${book.pages} pages`].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                </Link>
                <div className="flex items-center justify-end gap-2 px-3.5 pb-3">
                  {book.status === "live" ? (
                    <>
                      {book.flipSlug ? (
                        <a
                          href={sharePageUrl(book.flipSlug)}
                          target="_blank"
                          rel="noreferrer"
                          className={appButtonClass("light", "sm")}
                        >
                          Open live
                        </a>
                      ) : null}
                      <button type="button" className={appButtonClass("light", "sm")} onClick={() => setShareBook(book)}>
                        Share
                      </button>
                    </>
                  ) : null}
                  <Link
                    href={editHref(book.id)}
                    aria-label="More"
                    title="More"
                    className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft hover:bg-paper-2"
                  >
                    <Ellipsis aria-hidden size={18} strokeWidth={1.8} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <SideScroll cue="Swipe sideways for status, views, and leads.">
            <table className="w-full min-w-[560px] border-collapse text-[14px]">
              <thead>
                <tr>
                  {["Brochure", "Status", "Views", "Leads", "Updated"].map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className={cn(
                        "border-b border-line px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted",
                        header === "Updated" && "max-[760px]:hidden",
                      )}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((book) => (
                  <tr key={book.id}>
                    <td className="border-b border-line px-3 py-3">
                      <Link href={editHref(book.id)} className="flex items-center gap-3 text-ink no-underline">
                        {book.photo ? (
                          <img src={book.photo} alt="" className="h-[54px] w-[72px] shrink-0 rounded-lg object-cover" />
                        ) : (
                          <div className="h-[54px] w-[72px] shrink-0 rounded-lg bg-paper-2" />
                        )}
                        <b className="whitespace-nowrap text-[13px]">{book.address}</b>
                      </Link>
                    </td>
                    <td className="border-b border-line px-3 py-3">
                      <Pill tone={book.status === "live" ? "ok" : "neutral"}>{statusLabel(book.status)}</Pill>
                    </td>
                    <td className="border-b border-line px-3 py-3 text-[13px]">—</td>
                    <td className="border-b border-line px-3 py-3 text-[13px]">—</td>
                    <td className="border-b border-line px-3 py-3 text-[13px] text-muted max-[760px]:hidden">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SideScroll>
        </>
      )}
      <ShareModal
        open={Boolean(shareBook)}
        onOpenChange={(open) => {
          if (!open) setShareBook(null);
        }}
        live={shareBook?.status === "live" && Boolean(shareUrl)}
        url={shareUrl}
        persist={Boolean(shareBook?.flipSlug)}
      />
    </div>
  );
}
