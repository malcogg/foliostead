"use client";

import { Ellipsis, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SideScroll } from "@/components/app/side-scroll";
import { appButtonClass } from "@/components/app/chrome";
import { BROCHURE_SEARCH_EVENT } from "@/components/app/mobile-app-chrome";
import { ShareModal } from "@/components/editor/share-modal";
import { IconButton } from "@/components/ui/icon-button";
import { Pill } from "@/components/ui/pill";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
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

function pageCountLabel(pages: number) {
  return pages === 1 ? "1 page" : `${pages} pages`;
}

export function BrochuresList({ books = sampleBooks }: { books?: BrochureCard[] }) {
  const toast = useToast();
  const [rows, setRows] = useState(books);
  const [tab, setTab] = useState<TabId>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shareBook, setShareBook] = useState<BrochureCard | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BrochureCard | null>(null);
  const [deleting, setDeleting] = useState(false);
  const shareUrl = shareBook?.flipSlug ? sharePageUrl(shareBook.flipSlug) : null;

  const counts = {
    all: rows.length,
    live: rows.filter((book) => book.status === "live").length,
    drafts: rows.filter((book) => book.status === "draft").length,
    archived: rows.filter((book) => book.status === "archived").length,
  };

  useEffect(() => {
    function onSearch(event: Event) {
      const value = (event as CustomEvent<string>).detail ?? "";
      setSearchOpen(Boolean(value) || searchOpen);
      setQuery(value);
    }
    window.addEventListener(BROCHURE_SEARCH_EVENT, onSearch);
    return () => window.removeEventListener(BROCHURE_SEARCH_EVENT, onSearch);
  }, [searchOpen]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((book) => {
      const statusOk = tab === "all" || (tab === "live" && book.status === "live") || (tab === "drafts" && book.status === "draft") || (tab === "archived" && book.status === "archived");
      if (!statusOk) return false;
      if (!needle) return true;
      return `${book.address} ${book.city} ${book.price}`.toLowerCase().includes(needle);
    });
  }, [rows, query, tab]);

  function select(next: TabId) {
    if (next === tab) toast("Already selected");
    else setTab(next);
  }

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/brochures/${pendingDelete.id}`, { method: "DELETE" });
      if (!response.ok) {
        toast(response.status === 503 ? "Delete is not connected yet." : "The brochure was not deleted.");
        return;
      }
      const gone = pendingDelete.id;
      setRows((current) => current.filter((book) => book.id !== gone));
      setPendingDelete(null);
      if (shareBook?.id === gone) setShareBook(null);
      toast("Brochure deleted.");
    } catch {
      toast("The brochure was not deleted.");
    } finally {
      setDeleting(false);
    }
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
                tab === item.id && "bg-[var(--studio-solid-bg)] text-[var(--studio-solid-ink)]",
              )}
            >
              {item.label} {counts[item.id]}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1 max-[768px]:hidden">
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
          <div className="mt-4 hidden gap-4 min-[769px]:grid min-[769px]:grid-cols-3">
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
                    {book.photo ? (
                      <span className="absolute bottom-2.5 right-2.5 h-[72px] w-[54px] overflow-hidden rounded-[6px] border border-white/70 shadow-[0_8px_18px_-10px_rgba(12,13,15,.45)]">
                        <img src={book.photo} alt="" className="h-full w-full object-cover" />
                      </span>
                    ) : null}
                  </div>
                  <div className="px-3.5 py-3">
                    <b className="font-serif text-[17px] font-[450]">{book.address}</b>
                    <div className="text-[12px] text-muted">
                      {[book.city, book.price, pageCountLabel(book.pages)].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                </Link>
                <div className="flex items-center justify-end gap-2 px-3.5 pb-3">
                  {book.status !== "live" ? (
                    <Link href={editHref(book.id)} className={appButtonClass("light", "sm")}>
                      Continue editing
                    </Link>
                  ) : null}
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
                  <Popover open={menuId === book.id} onOpenChange={(open) => setMenuId(open ? book.id : null)}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label="More"
                        title="More"
                        className="inline-grid size-[34px] place-items-center rounded-control border-0 bg-transparent p-0 text-ink-soft hover:bg-paper-2"
                      >
                        <Ellipsis aria-hidden size={18} strokeWidth={1.8} />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-44 p-1.5">
                      <Link
                        href={editHref(book.id)}
                        className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold text-ink no-underline hover:bg-paper-2"
                        onClick={() => setMenuId(null)}
                      >
                        Continue editing
                      </Link>
                      {book.status === "live" && book.flipSlug ? (
                        <button
                          type="button"
                          className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold text-ink hover:bg-paper-2"
                          onClick={() => {
                            setMenuId(null);
                            setShareBook(book);
                          }}
                        >
                          Copy link
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[13.5px] font-semibold text-err hover:bg-err-soft"
                        onClick={() => {
                          setMenuId(null);
                          setPendingDelete(book);
                        }}
                      >
                        Delete
                      </button>
                    </PopoverContent>
                  </Popover>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 min-[769px]:hidden">
            {visible.map((book) => (
              <article key={`m-${book.id}`} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 rounded-[14px] border border-line bg-card p-2">
                <Link href={editHref(book.id)} className="relative block h-16 w-16 overflow-hidden rounded-[10px] bg-paper-2">
                  {book.photo ? <img src={book.photo} alt="" className="h-full w-full object-cover" /> : null}
                </Link>
                <Link href={editHref(book.id)} className="min-w-0 text-ink no-underline">
                  <b className="block truncate text-[15px]">{book.address}</b>
                  <div className="truncate text-[12px] text-muted">{[book.city, book.price, pageCountLabel(book.pages)].filter(Boolean).join(" · ")}</div>
                </Link>
                <div className="flex items-center">
                  <Link href={editHref(book.id)} aria-label="Continue editing" title="Continue editing" className="inline-grid size-[34px] place-items-center rounded-full text-ink-soft">
                    <Ellipsis aria-hidden size={18} strokeWidth={1.8} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="max-[768px]:hidden">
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
          </div>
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
        brochureId={shareBook?.id}
      />
      <Sheet
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
      >
        <SheetContent aria-labelledby="delete-brochure-title">
          <SheetTitle id="delete-brochure-title" className="font-serif text-[24px] font-[350]">
            {pendingDelete?.address ?? "Delete brochure"}
          </SheetTitle>
          <p className="mt-3 text-[14px] text-muted">
            {pendingDelete?.status === "live"
              ? "This brochure is live. Deleting it will stop its live /b/ link from working."
              : "This removes the brochure from your account."}
          </p>
          {pendingDelete?.status === "live" && pendingDelete.flipSlug ? (
            <p className="mt-2 break-all text-[13px] font-medium text-ink">
              {sharePageUrl(pendingDelete.flipSlug)}
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={appButtonClass("light")}
              disabled={deleting}
              onClick={() => setPendingDelete(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center rounded-full border border-err bg-err px-[18px] text-[14px] font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
              disabled={deleting}
              onClick={() => void confirmDelete()}
            >
              Delete brochure
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
