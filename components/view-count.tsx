"use client";

import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/components/animated-number";

export function ViewCount() {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/views", { method: "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views: number } | null) => {
        if (!cancelled && data && data.views > 0) setViews(data.views);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (views === null) return null;

  return (
    <span title="Visitors" className="text-muted-foreground">
      <AnimatedNumber value={views} />
    </span>
  );
}
