"use client";

export function LiveBuilderLoader({ status, step }: { status: string; step: number }) {
  return (
    <div className="relative grid min-h-[520px] flex-1 place-items-center overflow-hidden" data-live-builder="true">
      <div className="fs-magic" aria-hidden="true">
        <div className="aura a1" />
        <div className="aura a2" />
        <div className="aura a3" />
        <div className="dots" />
        <div className="dots2" />
      </div>
      <div className="relative z-[2] flex flex-col items-center gap-5">
        <div className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--studio-muted)]">Foliostead Studio · Live build</div>
        <div className="fs-bookwrap">
          <div className="fs-mark-pulse">
            <svg width="40" height="40" viewBox="0 0 32 32" aria-hidden="true">
              <rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" strokeWidth="2" />
              <rect x="9" y="8" width="10" height="7" rx="1" fill="#FF5A1F" />
              <path d="M9 19h10M9 22.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="fs-book" aria-hidden="true">
            <div className="cover" />
            <div className="half left" />
            <div className="half right" />
            <div className="flip f3" />
            <div className="flip f2" />
            <div className="flip f1" />
          </div>
        </div>
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--studio-border)] bg-[var(--studio-panel)] px-4 text-[13px] font-medium">
          {status}
        </div>
        <div className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3].map((index) => (
            <i key={index} className={`h-[3px] w-[22px] rounded-full ${index <= step ? "bg-accent" : "bg-[var(--studio-border)]"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
