"use client";

import {
  BarChart3,
  Bell,
  Box,
  Calendar,
  CreditCard,
  Download,
  Ellipsis,
  Files,
  Inbox,
  KeyRound,
  Menu,
  Palette,
  Settings,
  Share2,
  Waypoints,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { InfoPopover } from "@/components/ui/info-popover";
import { Pill } from "@/components/ui/pill";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Providers } from "@/components/ui/providers";
import { Sidebar, type SideGroup, type SideItem } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

const groups: SideGroup[] = [
  {
    label: "Workspace",
    items: [
      { id: "brochures", label: "Brochures", href: "/kit", icon: Files },
      { id: "leads", label: "Leads", href: "/kit?nav=leads", icon: Inbox, count: 3 },
      { id: "showings", label: "Showings", href: "/kit?nav=showings", icon: Calendar },
      { id: "automations", label: "Automations", href: "/kit?nav=automations", icon: Waypoints },
      { id: "analytics", label: "Analytics", href: "/kit?nav=analytics", icon: BarChart3 },
      { id: "brand", label: "Brand kit", href: "/kit?nav=brand", icon: Palette },
      { id: "addons", label: "3D & add-ons", href: "/kit?nav=addons", icon: Box },
      { id: "billing", label: "Billing", href: "/kit?nav=billing", icon: CreditCard },
      { id: "settings", label: "Settings", href: "/kit?nav=settings", icon: Settings },
      { id: "notifications", label: "Notifications", href: "/kit?nav=notifications", icon: Bell },
    ],
  },
];

const footer: SideItem[] = [
  { id: "api", label: "API / MCP", href: "/kit?nav=api", icon: KeyRound },
];

const rows = [
  { id: "sidebar", name: "Sidebar", state: "Ready" },
  { id: "toast", name: "Toast", state: "Ready" },
];

export function KitGallery() {
  return (
    <Providers>
      <Gallery />
    </Providers>
  );
}

function Gallery() {
  const params = useSearchParams();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [readingLight, setReadingLight] = useState(false);
  const [chip, setChip] = useState("split");
  const [selectedId, setSelectedId] = useState<string>();
  const currentId = params.get("nav") ?? "brochures";

  return (
    <div data-testid="kit" className="min-h-screen bg-paper font-dm text-body text-ink">
      <div className="min-[761px]:grid min-[761px]:grid-cols-[auto_1fr]">
        <Sidebar
          groups={groups}
          footer={footer}
          currentId={currentId}
          open={menuOpen}
          onOpenChange={setMenuOpen}
        />
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-paper px-4 min-[761px]:px-7">
            <button
              type="button"
              className="inline-grid size-[34px] place-items-center rounded-control text-ink-soft min-[761px]:hidden"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu aria-hidden size={16} strokeWidth={1.8} />
            </button>
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-accent">Dev</p>
              <h1 className="font-serif text-h3 font-[450]">UI kit</h1>
            </div>
            <Pill tone="warn" className="ml-2">
              Demo
            </Pill>
            <div className="ml-auto flex items-center gap-1">
              <Dialog>
                <DialogTrigger asChild>
                  <IconButton label="Share">
                    <Share2 aria-hidden size={16} strokeWidth={1.8} />
                  </IconButton>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle className="font-serif text-h3 font-[450]">Share</DialogTitle>
                  <p className="mt-2 text-[13.5px] text-muted">Demo only.</p>
                  <button
                    type="button"
                    className="mt-4 inline-flex h-10 items-center rounded-full bg-ink px-[18px] text-[14px] font-semibold text-white"
                    onClick={() => toast("Nothing was sent")}
                  >
                    Copy link
                  </button>
                </DialogContent>
              </Dialog>
              <IconButton label="Download" onClick={() => toast("Nothing was saved")}>
                <Download aria-hidden size={16} strokeWidth={1.8} />
              </IconButton>
              <Popover>
                <PopoverTrigger asChild>
                  <IconButton label="More">
                    <Ellipsis aria-hidden size={16} strokeWidth={1.8} />
                  </IconButton>
                </PopoverTrigger>
                <PopoverContent>
                  <button
                    type="button"
                    className="flex h-9 w-full items-center rounded-[8px] px-2 text-left text-[13px] font-medium hover:bg-paper"
                    onClick={() => toast("Nothing was saved")}
                  >
                    Duplicate
                  </button>
                </PopoverContent>
              </Popover>
              <InfoPopover label="About the kit">One kit for every screen.</InfoPopover>
            </div>
          </header>
          <main className="grid gap-4 p-4 min-[761px]:p-7">
            <section className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-panel p-5">
              <Switch label="Reading light" checked={readingLight} onCheckedChange={setReadingLight} />
              <Chip
                on={chip === "split"}
                onClick={() => (chip === "split" ? toast("Already selected") : setChip("split"))}
              >
                Split
              </Chip>
              <Chip
                on={chip === "bleed"}
                onClick={() => (chip === "bleed" ? toast("Already selected") : setChip("bleed"))}
              >
                Bleed
              </Chip>
              <Popover>
                <PopoverTrigger
                  className="inline-flex h-8 items-center rounded-full border border-line-strong bg-panel px-3 text-[13px] font-semibold"
                  type="button"
                >
                  Layout
                </PopoverTrigger>
                <PopoverContent>
                  <button
                    type="button"
                    className="flex h-9 w-full items-center rounded-[8px] px-2 text-left text-[13px] font-medium hover:bg-paper"
                    onClick={() => toast(chip === "split" ? "Already selected" : "Layout updated")}
                  >
                    Split
                  </button>
                </PopoverContent>
              </Popover>
            </section>
            <Tabs
              items={[
                { id: "overview", label: "Overview" },
                { id: "states", label: "States" },
              ]}
            >
              {(id) =>
                id === "states" ? (
                  <div className="grid gap-3">
                    <Pill tone="err">Payment failed</Pill>
                    <Skeleton className="h-8 w-48" />
                  </div>
                ) : (
                  <div className="grid gap-4">
                    <div className="rounded-card border border-line bg-panel p-5">
                      <DataTable
                        columns={[
                          { key: "name", header: "Part", cell: (row) => row.name },
                          {
                            key: "state",
                            header: "State",
                            cell: (row) => <Pill tone="ok">{row.state}</Pill>,
                          },
                        ]}
                        rows={rows}
                        selectedId={selectedId}
                        onSelect={(row) => {
                          if (row.id === selectedId) toast("Already selected");
                          else setSelectedId(row.id);
                        }}
                      />
                    </div>
                    <EmptyState
                      title="No brochures yet"
                      action={
                        <button
                          type="button"
                          className="inline-flex h-10 items-center rounded-full bg-ink px-[18px] text-[14px] font-semibold text-white"
                          onClick={() => toast("Nothing was saved")}
                        >
                          New brochure
                        </button>
                      }
                    />
                  </div>
                )
              }
            </Tabs>
          </main>
        </div>
      </div>
    </div>
  );
}

function Chip({
  on,
  children,
  onClick,
}: {
  on: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "chip inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
        on && "bg-ink text-white",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
