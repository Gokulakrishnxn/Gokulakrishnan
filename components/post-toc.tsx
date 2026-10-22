"use client";

import { SideRail } from "@/components/side-rail";
import type { RailTocItem } from "@/components/ui/rail-toc";

export function PostToc({ items }: { items: RailTocItem[] }) {
  return <SideRail items={items} title="On this page" />;
}
