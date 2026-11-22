"use client";

import { AskOrb } from "@/components/ask-orb";
import { PillNav } from "@/components/pill-nav";

// All navigation lives in the floating pill. The GK mark is hidden for now; to bring it
// back, render <Link href="/"><GKLogo animated className="h-[18px] w-auto overflow-visible" /></Link>
// (from next/link and @/components/icons) as the header's first child.
export function Nav({ ask = false }: { ask?: boolean }) {
  return (
    <header className="relative flex h-11 items-center justify-between">
      {ask && <AskOrb />}
      <PillNav />
    </header>
  );
}
