"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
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
    <span
      title={`${views.toLocaleString("en-US")} visitors`}
      className="inline-flex items-center gap-1.5 text-muted-foreground"
    >
      <Eye className="size-3.5" aria-hidden />
      <AnimatedNumber value={views} />
      <span className="sr-only">visitors</span>
    </span>
  );
}
