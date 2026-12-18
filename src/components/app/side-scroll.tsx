export function SideScroll({ cue, children }: { cue: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 min-w-0 max-w-full">
      <div
        tabIndex={0}
        aria-label={cue}
        className="max-w-full min-w-0 overflow-x-auto rounded-card border border-line bg-card px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {children}
      </div>
      <p className="mt-2 text-[12px] text-muted min-[761px]:hidden">{cue}</p>
    </div>
  );
}
