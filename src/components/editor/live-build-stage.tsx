"use client";

export function LiveBuildStage({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 z-[12] grid place-items-center overflow-hidden bg-[var(--studio-stage)]" data-live-build-stage="true">
      <div className="fs-magic" aria-hidden="true">
        <div className="aura a1" />
        <div className="aura a2" />
        <div className="aura a3" />
        <div className="dots" />
        <div className="dots2" />
      </div>
      <div className="relative z-[2] rounded-full border border-[var(--studio-border)] bg-[var(--studio-panel)] px-4 py-2 text-[13px] font-medium">
        {label}
      </div>
    </div>
  );
}
