import type { BookFormat } from "@/lib/brochure-formats";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinejoin: "round" as const,
};

export function FoldIcon({ format, className }: { format: BookFormat; className?: string }) {
  if (format === "trifold") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke}>
        <rect x="3" y="4" width="66" height="40" rx="3" />
        <path d="M25 4v40M47 4v40" />
      </svg>
    );
  }
  if (format === "gatefold") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke} strokeLinecap="round">
        <rect x="3" y="4" width="66" height="40" rx="3" />
        <path d="M20 4v40M52 4v40M12 20l4 4-4 4M60 20l-4 4 4 4" />
      </svg>
    );
  }
  if (format === "double-gatefold") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke}>
        <rect x="3" y="4" width="66" height="40" rx="3" />
        <path d="M11 4v40M20 4v40M52 4v40M61 4v40" />
      </svg>
    );
  }
  if (format === "accordion") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke} strokeLinecap="round">
        <rect x="3" y="4" width="66" height="40" rx="3" />
        <path d="M19.5 4v40M36 4v40M52.5 4v40" />
        <path d="M9 14l10 6-0 0 16.5-6 16.5 6 11-6" strokeWidth="1.4" />
      </svg>
    );
  }
  if (format === "double-parallel") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke}>
        <rect x="3" y="4" width="66" height="40" rx="3" />
        <path d="M19.5 4v40M36 4v40M52.5 4v40" />
      </svg>
    );
  }
  if (format === "single") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke}>
        <rect x="24" y="3" width="24" height="42" rx="3" />
        <path d="M29 12h14M29 18h14M29 24h9" />
      </svg>
    );
  }
  if (format === "french") {
    return (
      <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke}>
        <rect x="3" y="4" width="66" height="40" rx="3" />
        <path d="M36 4v40M3 24h66" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 48" className={className} aria-hidden {...stroke} strokeLinecap="round">
      <rect x="8" y="8" width="40" height="32" rx="3" />
      <path d="M48 12h12v28H28" />
      <path d="M20 18h16M20 24h16M20 30h10" />
    </svg>
  );
}
