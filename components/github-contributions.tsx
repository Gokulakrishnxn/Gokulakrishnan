"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { site } from "@/lib/site";

// the heatmap reads today's date, so it renders on the client only
const GitHubActivity = dynamic(
  () => import("@/components/ui/github-activity").then((m) => m.GitHubActivity),
  { ssr: false, loading: () => <div className="h-[190px] rounded-xl bg-muted" /> },
);

const scale = ["var(--gh-0)", "var(--gh-1)", "var(--gh-2)", "var(--gh-3)", "var(--gh-4)"];
const CELL = 9;
const GAP = 2; // gapFor(9) in github-activity
const PADDING = 32;
const WEEKS_PER_MONTH = 365.25 / 12 / 7;

export function GitHubContributions() {
  const ref = useRef<HTMLDivElement>(null);
  const [months, setMonths] = useState(12);

  // show as many months as fit the column, so the card never overflows on phones
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const weeks = Math.floor((entry.contentRect.width - PADDING + GAP) / (CELL + GAP));
      setMonths(Math.max(3, Math.min(12, Math.floor(weeks / WEEKS_PER_MONTH))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <GitHubActivity
        username={site.handle}
        accent={scale}
        cellSize={CELL}
        months={months}
        className="w-full! rounded-xl border border-border bg-surface dark:bg-surface"
      />
    </div>
  );
}
