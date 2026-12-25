"use client";

import { useMemo, useState } from "react";
import { appButtonClass } from "@/components/app/chrome";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { mockAgentCopy, mockCompanyCopy } from "@/lib/folio-mock";
import type { AgentPageSettings, BrochurePlacement, CompanyPageSettings } from "@/lib/public-pages";
import type { TenantBrochure } from "@/lib/tenant";
import { PublicAgentView, PublicCompanyView } from "@/components/public/public-profile";
import { safeHttpUrl } from "@/lib/safe-url";

type Book = Pick<TenantBrochure, "id" | "address" | "city" | "price" | "status" | "photo" | "flipSlug">;

function placeList(books: Book[], placements: BrochurePlacement[]): BrochurePlacement[] {
  const live = books.filter((book) => book.status === "live");
  return live.map((book, index) => {
    const found = placements.find((place) => place.brochureId === book.id);
    return found ?? { brochureId: book.id, visible: true, order: index };
  });
}

export function CompanyPageEditor({
  persist,
  companyName,
  phone,
  email,
  logoSrc,
  books,
  initial,
  publicPath,
}: {
  persist: boolean;
  companyName: string;
  phone: string;
  email: string;
  logoSrc: string;
  books: Book[];
  initial: CompanyPageSettings;
  publicPath: string;
}) {
  const toast = useToast();
  const [settings, setSettings] = useState(initial);
  const [undo, setUndo] = useState<CompanyPageSettings | null>(null);
  const placements = placeList(books, settings.placements);
  const preview = useMemo(
    () => ({
      slug: publicPath.split("/")[2] || "",
      name: companyName || "Your company",
      logoSrc,
      phone,
      email,
      website: safeHttpUrl(settings.website),
      tagline: settings.tagline,
      about: settings.about,
      highlights: settings.highlights,
      accent: settings.accent,
      brochures: books
        .filter((book) => book.status === "live" && book.flipSlug)
        .filter((book) => placements.find((place) => place.brochureId === book.id)?.visible !== false)
        .map((book) => ({
          id: book.id,
          address: book.address,
          city: book.city,
          price: book.price,
          photo: book.photo,
          href: book.flipSlug ? `/b/${book.flipSlug}` : "#",
        })),
    }),
    [books, companyName, email, logoSrc, phone, placements, publicPath, settings],
  );

  async function save() {
    if (!persist) {
      toast("Kept on this device");
      return;
    }
    const response = await fetch("/api/public-pages", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "company", settings: { ...settings, placements } }),
    });
    toast(response.ok ? "Company Page saved" : "The Company Page was not saved.");
  }

  return (
    <div data-app-ready="true" className="grid items-start gap-4 min-[980px]:grid-cols-2">
      <div className="overflow-hidden rounded-card border border-line bg-paper">
        <PublicCompanyView page={preview} preview />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={appButtonClass("accent", "sm")}
            onClick={() => {
              setUndo(settings);
              const copy = mockCompanyCopy({ companyName, brochureCount: books.filter((book) => book.status === "live").length });
              setSettings((current) => ({ ...current, ...copy }));
            }}
          >
            Generate with Folio
          </button>
          {undo ? (
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => { setSettings(undo); setUndo(null); }}>
              Undo
            </button>
          ) : null}
          <button type="button" className={appButtonClass("dark", "sm")} onClick={() => void save()}>
            Save
          </button>
        </div>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Tagline
          <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={settings.tagline} onChange={(event) => setSettings((current) => ({ ...current, tagline: event.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          About
          <textarea className="min-h-[96px] rounded-[10px] border border-line-strong px-3 py-2 font-medium" value={settings.about} onChange={(event) => setSettings((current) => ({ ...current, about: event.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Website
          <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={settings.website} onChange={(event) => setSettings((current) => ({ ...current, website: event.target.value }))} />
        </label>
        <div className="rounded-card border border-line bg-card p-4">
          <b>Public URL</b>
          <p className="mt-2 break-all text-[13px]">{publicPath || "Save to mint a public link."}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className={appButtonClass("light", "sm")}
              onClick={() => {
                if (!publicPath) return toast("Save to mint a public link.");
                void navigator.clipboard.writeText(`${location.origin}${publicPath}`);
                toast("Copied");
              }}
            >
              Copy link
            </button>
            {publicPath ? (
              <a href={publicPath} target="_blank" rel="noreferrer" className={appButtonClass("light", "sm")}>
                View live
              </a>
            ) : null}
          </div>
        </div>
        <div className="rounded-card border border-line bg-card p-4">
          <b>Published brochures on this page</b>
          <ul className="mt-3 flex flex-col gap-2">
            {placements.map((place, index) => {
              const book = books.find((row) => row.id === place.brochureId);
              if (!book) return null;
              return (
                <li key={place.brochureId} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[13px]">{book.address}</span>
                  <button type="button" className={appButtonClass("light", "sm")} onClick={() => {
                    if (index === 0) {
                      toast("Already first");
                      return;
                    }
                    const next = [...placements];
                    [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
                    setSettings((current) => ({ ...current, placements: next.map((row, order) => ({ ...row, order })) }));
                  }}>↑</button>
                  <button type="button" className={appButtonClass("light", "sm")} onClick={() => {
                    if (index === placements.length - 1) {
                      toast("Already last");
                      return;
                    }
                    const next = [...placements];
                    [next[index + 1], next[index]] = [next[index]!, next[index + 1]!];
                    setSettings((current) => ({ ...current, placements: next.map((row, order) => ({ ...row, order })) }));
                  }}>↓</button>
                  <Switch
                    label={`Show ${book.address}`}
                    hideLabel
                    checked={place.visible}
                    onCheckedChange={(visible) => {
                      setSettings((current) => ({
                        ...current,
                        placements: placements.map((row) => (row.brochureId === place.brochureId ? { ...row, visible } : row)),
                      }));
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function AgentPageEditor({
  persist,
  name,
  companyName,
  phone,
  email,
  photoSrc,
  books,
  initial,
  publicPath,
  companyPath,
}: {
  persist: boolean;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  photoSrc: string;
  books: Book[];
  initial: AgentPageSettings;
  publicPath: string;
  companyPath: string;
}) {
  const toast = useToast();
  const [settings, setSettings] = useState(initial);
  const [undo, setUndo] = useState<AgentPageSettings | null>(null);
  const placements = placeList(books, settings.placements);
  const preview = {
    companySlug: companyPath.split("/")[2] || "",
    agentSlug: publicPath.split("/")[3] || "",
    name: name || "Your name",
    title: settings.title,
    companyName,
    photoSrc,
    bannerSrc: settings.bannerSrc,
    phone,
    email,
    headline: settings.headline,
    bio: settings.bio,
    highlights: settings.highlights,
    instagram: safeHttpUrl(settings.instagram),
    linkedin: safeHttpUrl(settings.linkedin),
    brochures: books
      .filter((book) => book.status === "live" && book.flipSlug)
      .filter((book) => placements.find((place) => place.brochureId === book.id)?.visible !== false)
      .map((book) => ({
        id: book.id,
        address: book.address,
        city: book.city,
        price: book.price,
        photo: book.photo,
        href: book.flipSlug ? `/b/${book.flipSlug}` : "#",
      })),
  };

  async function save() {
    if (!persist) {
      toast("Kept on this device");
      return;
    }
    const response = await fetch("/api/public-pages", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "agent", settings: { ...settings, placements } }),
    });
    toast(response.ok ? "Agent Page saved" : "The Agent Page was not saved.");
  }

  return (
    <div data-app-ready="true" className="grid items-start gap-4 min-[980px]:grid-cols-2">
      <div className="overflow-hidden rounded-card border border-line bg-paper">
        <PublicAgentView page={preview} preview companyHref={companyPath || "/app/company"} />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={appButtonClass("accent", "sm")}
            onClick={() => {
              setUndo(settings);
              setSettings((current) => ({ ...current, ...mockAgentCopy({ name, companyName }) }));
            }}
          >
            Auto-fill with Folio
          </button>
          {undo ? (
            <button type="button" className={appButtonClass("light", "sm")} onClick={() => { setSettings(undo); setUndo(null); }}>
              Undo
            </button>
          ) : null}
          <button type="button" className={appButtonClass("dark", "sm")} onClick={() => void save()}>
            Save
          </button>
        </div>
        <p className="text-[12.5px] text-muted">Profile photo comes from your account. Brand kit fills the company name and contact.</p>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Title
          <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={settings.title} onChange={(event) => setSettings((current) => ({ ...current, title: event.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Headline
          <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={settings.headline} onChange={(event) => setSettings((current) => ({ ...current, headline: event.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Bio
          <textarea className="min-h-[96px] rounded-[10px] border border-line-strong px-3 py-2 font-medium" value={settings.bio} onChange={(event) => setSettings((current) => ({ ...current, bio: event.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          Instagram
          <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={settings.instagram} onChange={(event) => setSettings((current) => ({ ...current, instagram: event.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold">
          LinkedIn
          <input className="h-[42px] rounded-[10px] border border-line-strong px-3 font-medium" value={settings.linkedin} onChange={(event) => setSettings((current) => ({ ...current, linkedin: event.target.value }))} />
        </label>
        <div className="rounded-card border border-line bg-card p-4">
          <b>Public URL</b>
          <p className="mt-2 break-all text-[13px]">{publicPath || "Save to mint a public link."}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className={appButtonClass("light", "sm")}
              onClick={() => {
                if (!publicPath) return toast("Save to mint a public link.");
                void navigator.clipboard.writeText(`${location.origin}${publicPath}`);
                toast("Copied");
              }}
            >
              Copy link
            </button>
            {publicPath ? (
              <a href={publicPath} target="_blank" rel="noreferrer" className={appButtonClass("light", "sm")}>
                View live
              </a>
            ) : null}
          </div>
        </div>
        <div className="rounded-card border border-line bg-card p-4">
          <b>Brochure order & visibility</b>
          <ul className="mt-3 flex flex-col gap-2">
            {placements.map((place, index) => {
              const book = books.find((row) => row.id === place.brochureId);
              if (!book) return null;
              return (
                <li key={place.brochureId} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[13px]">{book.address}</span>
                  <button type="button" className={appButtonClass("light", "sm")} onClick={() => {
                    if (index === 0) {
                      toast("Already first");
                      return;
                    }
                    const next = [...placements];
                    [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
                    setSettings((current) => ({ ...current, placements: next.map((row, order) => ({ ...row, order })) }));
                  }}>↑</button>
                  <button type="button" className={appButtonClass("light", "sm")} onClick={() => {
                    if (index === placements.length - 1) {
                      toast("Already last");
                      return;
                    }
                    const next = [...placements];
                    [next[index + 1], next[index]] = [next[index]!, next[index + 1]!];
                    setSettings((current) => ({ ...current, placements: next.map((row, order) => ({ ...row, order })) }));
                  }}>↓</button>
                  <Switch
                    label={`Show ${book.address}`}
                    hideLabel
                    checked={place.visible}
                    onCheckedChange={(visible) => {
                      setSettings((current) => ({
                        ...current,
                        placements: placements.map((row) => (row.brochureId === place.brochureId ? { ...row, visible } : row)),
                      }));
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
