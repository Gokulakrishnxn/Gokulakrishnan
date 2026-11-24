"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Eye } from "lucide-react";
import { AnimatedNumber } from "@/components/animated-number";
import { cn } from "@/lib/utils";

// Home page views, with an eye icon. Counts once per browser session; other pages show nothing.
export function PageViews({ className }: { className?: string }) {
  const pathname = usePathname();
  const [views, setViews] = useState<{ path: string; count: number } | null>(null);

  const home = pathname === "/";

  useEffect(() => {
    if (!home) return;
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
        if (!cancelled) setViews({ path: pathname, count: data?.views ?? 0 });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname, home]);

  const count = home && views && views.path === pathname ? views.count : null;

  const title = !home
    ? "Site analytics"
    : count === null
      ? "Page views"
      : `${count.toLocaleString("en-US")} views of the home page`;

  return (
    <Link
        href="/analytics"
        title={`${title} · see all analytics`}
        className={cn(
          "inline-flex min-h-8 items-center gap-1.5 rounded-md text-muted-foreground tabular-nums transition-colors duration-150 hover:text-foreground",
          className,
        )}
      >
        {home ? (
          <>
            <Eye className="size-3.5" aria-hidden />
            {count === null ? (
              <span aria-hidden className="inline-block h-[0.7em] w-5 animate-pulse rounded-sm bg-muted" />
            ) : (
              <AnimatedNumber value={count} />
            )}
            <span className="sr-only">views, see all analytics</span>
          </>
        ) : (
          <>
            <BarChart3 className="size-3.5" aria-hidden />
            <span className="sr-only">Open site analytics</span>
          </>
        )}
    </Link>
  );
}
