"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Eye } from "lucide-react";
import { AnimatedNumber } from "@/components/animated-number";
import { cn } from "@/lib/utils";

// Views for the page you're on, with an eye icon. Counts once per page per browser session.
export function PageViews({ className }: { className?: string }) {
  const pathname = usePathname();
  const [views, setViews] = useState<{ path: string; count: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const seenKey = `viewed:${pathname}`;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(seenKey) === "1";
      window.sessionStorage.setItem(seenKey, "1");
    } catch {
      // storage blocked: count this visit and move on
    }

    const request = seen
      ? fetch(`/api/views?path=${encodeURIComponent(pathname)}`)
      : fetch("/api/views", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ path: pathname }),
        });

    request
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views: number } | null) => {
        if (!cancelled && data && data.views > 0) setViews({ path: pathname, count: data.views });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!views || views.path !== pathname) return null;

  return (
    <span
      title={`${views.count.toLocaleString("en-US")} views of this page`}
      className={cn("inline-flex items-center gap-1.5 text-muted-foreground", className)}
    >
      <Eye className="size-3.5" aria-hidden />
      <AnimatedNumber value={views.count} />
      <span className="sr-only">views</span>
    </span>
  );
}
