import { sampleBrochure } from "./fixtures";

/** Sample people asking about the one live book. Nothing here was received or sent. */

export const leadTabs = ["all", "new", "showings", "follow-ups"] as const;
export type LeadTab = (typeof leadTabs)[number];

export type LeadPane = "new" | "showings" | "info" | "follow-ups";

export type SampleLead = {
  id: string;
  name: string;
  pane: LeadPane;
  type: string;
  note: string;
  question: string;
  when: string;
  status: string;
};

export const sampleLeads: SampleLead[] = [
  {
    id: "a",
    name: "Sample lead A",
    pane: "new",
    type: "Request info",
    note: "Marina?",
    question: "Is the marina part of the property?",
    when: "2 h ago",
    status: "New",
  },
  {
    id: "b",
    name: "Sample lead B",
    pane: "showings",
    type: "Showing",
    note: "Sat 10:00",
    question: "Can we see 220 Lake Shore DR #1008 on Saturday at 10:00?",
    when: "Yesterday",
    status: "Replied",
  },
  {
    id: "c",
    name: "Sample lead C",
    pane: "info",
    type: "Request info",
    note: "—",
    question: "What is the price?",
    when: "Yesterday",
    status: "Auto-replied",
  },
  {
    id: "d",
    name: "Sample lead D",
    pane: "follow-ups",
    type: "PDF download",
    note: "Gated",
    question: "Can I have the brochure PDF?",
    when: "3 days ago",
    status: "Follow-up day 3",
  },
  {
    id: "e",
    name: "Sample lead E",
    pane: "showings",
    type: "Showing",
    note: "Weekday evening",
    question: "Is a weekday evening showing possible?",
    when: "5 days ago",
    status: "Showing set",
  },
];

export const followUpSteps = [
  "Instant auto-reply",
  "Day 1 follow-up",
  "Day 3 follow-up",
  "Day 7 check-in",
] as const;

export const listingReply = `The building at ${sampleBrochure.address} sits beside Lake Park Harbor Marina. Furniture is negotiable and is not included in the ${sampleBrochure.price} price.`;

export function leadOnTab(lead: SampleLead, tab: LeadTab) {
  if (tab === "all") return true;
  return lead.pane === tab;
}

export const settingsTabs = ["workspace", "team", "notifications", "api"] as const;
export type SettingsTab = (typeof settingsTabs)[number];

export const notifyPrefs = [
  { id: "lead", label: "New lead", email: true, inApp: true },
  { id: "showing", label: "Showing request", email: true, inApp: true },
  { id: "open", label: "Brochure opened", email: false, inApp: true },
  { id: "job", label: "3D job ready / re-shoot", email: true, inApp: true },
  { id: "digest", label: "Weekly digest", email: true, inApp: true },
  { id: "balance", label: "Low balance / payment failed", email: true, inApp: true },
] as const;
