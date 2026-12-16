"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useToast } from "./toast";

export type TabItem = {
  id: string;
  label: string;
};

type TabsProps = {
  items: TabItem[];
  children: (id: string) => React.ReactNode;
};

export function Tabs({ items, children }: TabsProps) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const fallback = items[0]?.id ?? "";
  const current = params.get("tab") ?? fallback;

  function select(next: string) {
    if (next === current) {
      toast("Already selected");
      return;
    }
    const query = new URLSearchParams(params.toString());
    if (next === fallback) query.delete("tab");
    else query.set("tab", next);
    const text = query.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  }

  return (
    <TabsPrimitive.Root value={current} onValueChange={select}>
      <TabsPrimitive.List className="flex gap-2">
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.id}
            value={item.id}
            onClick={() => {
              if (item.id === current) toast("Already selected");
            }}
            className={cn(
              "inline-flex h-7 items-center rounded-full bg-paper-2 px-[11px] text-[12.5px] font-semibold text-ink-soft",
              "data-[state=active]:bg-ink data-[state=active]:text-white",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            )}
          >
            {item.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Content key={item.id} value={item.id} className="mt-4 outline-none">
          {children(item.id)}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
