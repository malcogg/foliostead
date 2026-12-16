"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { IconButton } from "./icon-button";

type InfoPopoverProps = {
  label: string;
  children: React.ReactNode;
};

export function InfoPopover({ label, children }: InfoPopoverProps) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);

  function close() {
    setPinned(false);
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <PopoverTrigger asChild>
        <IconButton
          label={label}
          data-testid="info-trigger"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => {
            if (!pinned) setOpen(false);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            if (!pinned) setOpen(false);
          }}
          onClick={(event) => {
            event.preventDefault();
            setPinned(true);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <Info aria-hidden size={16} strokeWidth={1.8} />
        </IconButton>
      </PopoverTrigger>
      <PopoverContent
        data-testid="info-popover"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={close}
        onPointerDownOutside={close}
      >
        <div className="px-2 py-1.5 text-[13.5px] leading-snug">{children}</div>
      </PopoverContent>
    </Popover>
  );
}
