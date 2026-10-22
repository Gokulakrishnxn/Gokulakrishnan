"use client";

import { RailToc, type RailTocItem } from "@/components/ui/rail-toc";

export function PostToc({ items }: { items: RailTocItem[] }) {
  if (items.length === 0) return null;
  return (
    <RailToc items={items} offset={120} title="On this page" className="w-full! text-[0.8125rem]" />
  );
}
