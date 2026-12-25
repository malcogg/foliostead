"use client";

import { FileDown, Globe, Home, Pencil } from "lucide-react";
import Link from "next/link";
import { Tooltip } from "@/components/ui/tooltip";

function RailButton({
  label,
  href,
  active,
  onClick,
  children,
}: {
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const className = `relative grid size-8 place-items-center rounded-[8px] ${active ? "bg-white/10 text-white" : "text-[#8A8A92] hover:bg-white/5 hover:text-[#F2F2F3]"}`;
  if (href) {
    return (
      <Tooltip label={label} side="right">
        <Link href={href} aria-label={label} className={className}>
          {children}
        </Link>
      </Tooltip>
    );
  }
  return (
    <Tooltip label={label} side="right">
      <button type="button" aria-label={label} className={className} onClick={onClick}>
        {children}
      </button>
    </Tooltip>
  );
}

export function StudioRail({ onExport }: { onExport: () => void }) {
  return (
    <aside className="row-span-3 flex flex-col items-center gap-1 border-r border-white/[0.04] py-2.5 pb-3 max-[768px]:hidden" aria-label="Studio rail">
      <Tooltip label="Foliostead" side="right">
        <div className="mb-2.5 grid size-[30px] place-items-center rounded-[8px] text-[#E8E8EA]">
          <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="9" y="8" width="10" height="7" rx="1" fill="#FF5A1F" />
            <path d="M9 19h10M9 22.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </Tooltip>
      <RailButton label="Dashboard" href="/app/brochures">
        <Home aria-hidden size={17} strokeWidth={1.8} />
      </RailButton>
      <RailButton label="Editor" active>
        <Pencil aria-hidden size={17} strokeWidth={1.8} />
      </RailButton>
      <RailButton label="Export PDF" onClick={onExport}>
        <FileDown aria-hidden size={17} strokeWidth={1.8} />
      </RailButton>
      <span className="flex-1" />
      <RailButton label="Homepage" href="/">
        <Globe aria-hidden size={17} strokeWidth={1.8} />
      </RailButton>
    </aside>
  );
}
