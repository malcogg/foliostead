"use client";

import { BarChart3, Ellipsis, Globe, Grid2x2, Menu, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { demoNav, iconFor } from "@/lib/demo/nav";

export const BROCHURE_SEARCH_EVENT = "foliostead-search";

const AFTER_PUBLISH = new Set(["leads", "analytics", "company", "agent"]);

export function MobileAppChrome({
  account,
  onSearch,
  hasPublished = false,
}: {
  account?: React.ReactNode;
  onSearch?: () => void;
  hasPublished?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [nav, setNav] = useState(false);
  const [more, setMore] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const ready = demoNav.filter((item) => item.ready && (hasPublished || !AFTER_PUBLISH.has(item.id)));

  function publishSearch(value: string) {
    setQuery(value);
    window.dispatchEvent(new CustomEvent(BROCHURE_SEARCH_EVENT, { detail: value }));
  }

  function stayOrGo(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (pathname === href) {
      event.preventDefault();
      toast("You're on this page");
    }
  }

  return (
    <div className="min-[769px]:hidden">
      <header className="fixed inset-x-0 top-0 z-40 flex h-[52px] items-center justify-between bg-[#09090B] px-2.5 text-[#EDEDEF]">
        <button type="button" aria-label="Menu" title="Menu" className="grid size-9 place-items-center rounded-full" onClick={() => setNav(true)}>
          <Menu aria-hidden size={20} strokeWidth={1.8} />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Search"
            title="Search"
            className="grid size-9 place-items-center rounded-full"
            onClick={() => {
              setSearch((value) => {
                const next = !value;
                if (!next) publishSearch("");
                return next;
              });
              onSearch?.();
            }}
          >
            <Search aria-hidden size={18} strokeWidth={1.8} />
          </button>
          <Link href="/app/new" aria-label="Create brochure" title="Create brochure" className="grid size-9 place-items-center rounded-full border border-white/10 bg-[#17171A]">
            <Plus aria-hidden size={18} strokeWidth={2} />
          </Link>
          {account}
        </div>
      </header>
      {search ? (
        <div className="fixed left-[54px] right-[96px] top-2 z-50">
          <input
            type="search"
            aria-label="Search brochures"
            placeholder="Search brochures"
            value={query}
            onChange={(event) => publishSearch(event.target.value)}
            className="h-9 w-full rounded-full border border-white/10 bg-[#17171A] px-3.5 text-[14px] text-white outline-none"
          />
        </div>
      ) : null}
      <nav className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-white/10 bg-[#0A0A0C] p-1.5" aria-label="Dashboard">
        <Link
          href="/app/brochures"
          aria-label="Brochures"
          title="Brochures"
          aria-current={pathname.startsWith("/app/brochures") ? "page" : undefined}
          className={`grid size-[42px] place-items-center rounded-full ${pathname.startsWith("/app/brochures") ? "bg-white/15 text-white" : "text-[#E4E4E7]"}`}
          onClick={(event) => stayOrGo(event, "/app/brochures")}
        >
          <Grid2x2 aria-hidden size={18} strokeWidth={1.8} />
        </Link>
        <button type="button" aria-label="Public pages" title="Public pages" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setMore(true)}>
          <Globe aria-hidden size={18} strokeWidth={1.8} />
        </button>
        <Link href="/app/new" aria-label="Create brochure" title="Create brochure" className="grid size-[42px] place-items-center rounded-full text-white">
          <Plus aria-hidden size={18} strokeWidth={2} />
        </Link>
        {hasPublished ? (
          <Link
            href="/app/analytics"
            aria-label="Analytics and leads"
            title="Analytics and leads"
            aria-current={pathname === "/app/analytics" ? "page" : undefined}
            className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]"
            onClick={(event) => stayOrGo(event, "/app/analytics")}
          >
            <BarChart3 aria-hidden size={18} strokeWidth={1.8} />
          </Link>
        ) : null}
        <button type="button" aria-label="More" title="More" className="grid size-[42px] place-items-center rounded-full text-[#E4E4E7]" onClick={() => setMore(true)}>
          <Ellipsis aria-hidden size={18} />
        </button>
      </nav>
      {nav || more ? (
        <div className="fixed inset-0 z-50 bg-black/45" onClick={() => { setNav(false); setMore(false); }} />
      ) : null}
      {nav ? (
        <div className="fixed inset-x-0 bottom-0 top-[52px] z-50 overflow-auto rounded-t-[20px] bg-[#0A0A0C] px-3 pb-8 text-[#F4F4F5]" role="dialog" aria-label="App navigation">
          <div className="mx-auto mt-3 h-1 w-9 rounded bg-[#3A3A40]" />
          <div className="flex items-center justify-between px-2 py-3">
            <b>Foliostead</b>
            <button type="button" aria-label="Close" onClick={() => setNav(false)}>
              <X aria-hidden size={18} />
            </button>
          </div>
          {ready.map((item) => {
            const Icon = iconFor(item.id);
            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex min-h-11 items-center gap-3 rounded-[10px] px-2.5 text-[15.5px] text-[#F1F1F3] no-underline"
                onClick={(event) => {
                  stayOrGo(event, item.href);
                  setNav(false);
                }}
              >
                <Icon aria-hidden size={18} strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </div>
      ) : null}
      {more ? (
        <div className="fixed bottom-[74px] left-1/2 z-50 w-[min(280px,calc(100vw-28px))] -translate-x-1/2 rounded-2xl border border-white/10 bg-[#0A0A0C] p-2 text-[#F4F4F5]">
          {hasPublished ? (
            <>
              <Link href="/app/company" className="flex min-h-11 items-center px-2.5 no-underline" onClick={() => setMore(false)}>
                Company Page
              </Link>
              <Link href="/app/agent" className="flex min-h-11 items-center px-2.5 no-underline" onClick={() => setMore(false)}>
                Agent Page
              </Link>
              <button type="button" className="flex min-h-11 w-full items-center px-2.5 text-left" onClick={() => { setMore(false); router.push("/app/leads"); }}>
                Leads
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
