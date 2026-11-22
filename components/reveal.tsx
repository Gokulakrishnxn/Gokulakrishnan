"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * A section that fades and un-blurs as it scrolls into view.
 * `nav` registers it in the pill nav's section list.
 */
export function Reveal({
  nav,
  delay = 0,
  className,
  children,
}: {
  nav?: string;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={nav ? nav.toLowerCase().replace(/\s+/g, "-") : undefined}
      data-nav={nav}
      className={cn("mk-reveal scroll-mt-20", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </section>
  );
}
