"use client";

import { useSyncExternalStore } from "react";
import type { BrochureDraft, DraftPatch } from "@/lib/brochure-draft";
import { LOCAL_DRAFT_ID } from "@/lib/brochure-draft";

const KEY = "fs-intake-draft";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

export function readLocalDraft(): BrochureDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as BrochureDraft;
    return { ...draft, pages: Array.isArray(draft.pages) ? draft.pages : [] };
  } catch {
    return null;
  }
}

export function writeLocalDraft(draft: BrochureDraft) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...draft, id: LOCAL_DRAFT_ID }));
}

/** Keyless steps read the device draft. Signed-in steps keep the server row. */
export function useIntakeDraft(persist: boolean, draft: BrochureDraft) {
  const raw = useSyncExternalStore(
    subscribe,
    () => (persist ? "" : sessionStorage.getItem(KEY) ?? ""),
    () => "",
  );
  if (persist || !raw) return draft;
  try {
    const local = JSON.parse(raw) as BrochureDraft;
    return { ...local, pages: Array.isArray(local.pages) ? local.pages : [] };
  } catch {
    return draft;
  }
}

export async function saveDraft(persist: boolean, draft: BrochureDraft, patch: DraftPatch) {
  const next = { ...draft, ...patch, facts: patch.facts ?? draft.facts };
  if (!persist) {
    writeLocalDraft(next);
    return next;
  }
  const response = await fetch(`/api/brochures/${draft.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(patch),
  });
  const body = (await response.json()) as { ok?: boolean; draft?: BrochureDraft };
  if (!response.ok || !body.draft) throw new Error("not_saved");
  return body.draft;
}

export async function generateDraftPages(persist: boolean, draftId: string) {
  if (!persist) return { ok: true as const };
  const response = await fetch(`/api/brochures/${draftId}/generate`, { method: "POST" });
  const body = (await response.json()) as {
    ok?: boolean;
    error?: string;
    errors?: { message: string }[];
    draft?: BrochureDraft;
  };
  if (response.status === 503) return { ok: false as const, message: "Page generation is not connected yet." };
  if (!response.ok || !body.ok) {
    const message = body.errors?.map((error) => error.message).join(" ") || "The pages were not generated.";
    return { ok: false as const, message };
  }
  return { ok: true as const, draft: body.draft };
}
