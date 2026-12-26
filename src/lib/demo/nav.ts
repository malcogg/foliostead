import type { LucideIcon } from "lucide-react";
import { BarChart3, Bell, Box, Building2, CreditCard, Files, Inbox, Palette, Plus, Settings, UserRound } from "lucide-react";

export type DemoNavItem = {
  id: string;
  label: string;
  href: string;
  ready: boolean;
  group: "workspace" | "public" | "account";
};

/**
 * Routes that are not ready stay in this list and are not rendered.
 * Phase 2b and later flip `ready` when the page exists.
 */
export const demoNav = [
  { id: "new", label: "New brochure", href: "/app/new", ready: true, group: "workspace" },
  { id: "brochures", label: "Brochures", href: "/app/brochures", ready: true, group: "workspace" },
  { id: "leads", label: "Leads", href: "/app/leads", ready: true, group: "workspace" },
  { id: "showings", label: "Showings", href: "/app/leads?tab=showings", ready: false, group: "workspace" },
  { id: "automations", label: "Automations", href: "/app/leads?tab=follow-ups", ready: false, group: "workspace" },
  { id: "analytics", label: "Analytics", href: "/app/analytics", ready: true, group: "workspace" },
  { id: "brand", label: "Brand kit", href: "/app/brand", ready: true, group: "workspace" },
  { id: "addons", label: "3D & add-ons", href: "/app/3d-jobs", ready: true, group: "workspace" },
  { id: "company", label: "Company Page", href: "/app/company", ready: true, group: "public" },
  { id: "agent", label: "Agent Page", href: "/app/agent", ready: true, group: "public" },
  { id: "billing", label: "Billing", href: "/app/billing", ready: true, group: "account" },
  { id: "settings", label: "Settings", href: "/app/settings", ready: true, group: "account" },
  { id: "api", label: "API / MCP", href: "/app/settings?tab=api", ready: false, group: "account" },
  { id: "notifications", label: "Notifications", href: "/app/notifications", ready: true, group: "account" },
] as const satisfies readonly DemoNavItem[];

const icons: Record<(typeof demoNav)[number]["id"], LucideIcon | null> = {
  new: Plus,
  brochures: Files,
  leads: Inbox,
  showings: null,
  automations: null,
  analytics: BarChart3,
  brand: Palette,
  addons: Box,
  company: Building2,
  agent: UserRound,
  billing: CreditCard,
  settings: Settings,
  api: null,
  notifications: Bell,
};

export function iconFor(id: (typeof demoNav)[number]["id"]) {
  const icon = icons[id];
  if (!icon) throw new Error(`No icon for ready nav item ${id}`);
  return icon;
}
