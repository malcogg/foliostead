import type { LucideIcon } from "lucide-react";
import { CreditCard, Files, Inbox, Palette, Plus, Settings } from "lucide-react";

export type DemoNavItem = {
  id: string;
  label: string;
  href: string;
  ready: boolean;
  group: "workspace" | "account";
};

/**
 * Routes that are not ready stay in this list and are not rendered.
 * Phase 2b and later flip `ready` when the page exists.
 */
export const demoNav = [
  { id: "new", label: "New brochure", href: "/new", ready: true, group: "workspace" },
  { id: "brochures", label: "Brochures", href: "/app/brochures", ready: true, group: "workspace" },
  { id: "leads", label: "Leads", href: "/app/leads", ready: true, group: "workspace" },
  { id: "showings", label: "Showings", href: "/app/leads?tab=showings", ready: false, group: "workspace" },
  { id: "automations", label: "Automations", href: "/app/leads?tab=follow-ups", ready: false, group: "workspace" },
  { id: "analytics", label: "Analytics", href: "/app/analytics", ready: false, group: "workspace" },
  { id: "brand", label: "Brand kit", href: "/app/brand", ready: true, group: "workspace" },
  { id: "addons", label: "3D & add-ons", href: "/app/addons", ready: false, group: "workspace" },
  { id: "billing", label: "Billing", href: "/app/billing", ready: true, group: "account" },
  { id: "settings", label: "Settings", href: "/app/settings", ready: true, group: "account" },
  { id: "api", label: "API / MCP", href: "/app/settings?tab=api", ready: false, group: "account" },
  { id: "notifications", label: "Notifications", href: "/app/notifications", ready: false, group: "account" },
] as const satisfies readonly DemoNavItem[];

const icons: Record<(typeof demoNav)[number]["id"], LucideIcon | null> = {
  new: Plus,
  brochures: Files,
  leads: Inbox,
  showings: null,
  automations: null,
  analytics: null,
  brand: Palette,
  addons: null,
  billing: CreditCard,
  settings: Settings,
  api: null,
  notifications: null,
};

export function iconFor(id: (typeof demoNav)[number]["id"]) {
  const icon = icons[id];
  if (!icon) throw new Error(`No icon for ready nav item ${id}`);
  return icon;
}
