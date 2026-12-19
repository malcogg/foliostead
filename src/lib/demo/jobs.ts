import { formatCredits } from "@/lib/credits";

/** Sample 3D jobs for the keyless dashboard. Nothing here is running or charged. */

export type JobStatus = "waiting" | "running" | "ready" | "reshoot" | "live";

export type SampleJob = {
  id: string;
  space: string;
  step: string;
  status: JobStatus;
  statusLabel: string;
  notes: string;
  action: "open" | "details" | "upload";
  costCredits: number;
};

export const sampleJobs: SampleJob[] = [
  {
    id: "living-draft",
    space: "Living",
    step: "Atlas · draft",
    status: "ready",
    statusLabel: "Ready",
    notes: "38 frames",
    action: "open",
    costCredits: 50,
  },
  {
    id: "living-refined",
    space: "Living",
    step: "Atlas · refined",
    status: "running",
    statusLabel: "~12 min left",
    notes: "38 frames",
    action: "details",
    costCredits: 500,
  },
  {
    id: "kitchen",
    space: "Kitchen",
    step: "Capture check",
    status: "reshoot",
    statusLabel: "Re-shoot",
    notes: "Too few floor views",
    action: "upload",
    costCredits: 0,
  },
  {
    id: "primary",
    space: "Primary suite",
    step: "—",
    status: "waiting",
    statusLabel: "Waiting",
    notes: "—",
    action: "upload",
    costCredits: 0,
  },
  {
    id: "living-360",
    space: "Living 360°",
    step: "Panorama",
    status: "live",
    statusLabel: "Live in book",
    notes: "1 pano",
    action: "open",
    costCredits: 0,
  },
];

export const sampleJobStats = {
  running: "1",
  ready: "2",
  reshoot: "1",
  cost: formatCredits(550).dollars,
} as const;

export const jobPipeline = ["Upload", "Checks", "Draft", "Refined", "Explore live"] as const;
