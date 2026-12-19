"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "./sheet";

export function IntakeHint({ label, children }: { label: string; children: React.ReactNode }) {
  const [sheet, setSheet] = useState(false);
  const [pop, setPop] = useState(false);

  function open(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (window.matchMedia("(max-width: 760px)").matches) setSheet(true);
    else setPop(true);
  }

  return (
    <>
      <span className="min-[761px]:hidden">
        <Sheet open={sheet} onOpenChange={setSheet}>
          <SheetTrigger asChild>
            <IconButton label={label} onClick={open}>
              <Info aria-hidden size={16} strokeWidth={1.8} />
            </IconButton>
          </SheetTrigger>
          <SheetContent>
            <SheetTitle className="font-serif text-[19px] font-[450]">{label}</SheetTitle>
            <SheetDescription className="mt-2 text-[14px] leading-normal text-ink">{children}</SheetDescription>
          </SheetContent>
        </Sheet>
      </span>
      <span className="max-[760px]:hidden">
        <Popover open={pop} onOpenChange={setPop}>
          <PopoverTrigger asChild>
            <IconButton label={label} onClick={open}>
              <Info aria-hidden size={16} strokeWidth={1.8} />
            </IconButton>
          </PopoverTrigger>
          <PopoverContent data-testid="info-popover">
            <div className="px-2 py-1.5 text-[13.5px] leading-snug">{children}</div>
          </PopoverContent>
        </Popover>
      </span>
    </>
  );
}
