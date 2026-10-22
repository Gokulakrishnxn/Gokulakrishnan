"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const STEP = 55;
const CARET = "▍";

// Types the tab title in, letter by letter, on each page and when you return to the tab
export function AnimatedTitle() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    let full = "";

    const type = () => {
      window.clearTimeout(timer);
      // Next sets the real title for this route; read it once it has landed
      full = document.title.replace(CARET, "") || full;
      let i = 0;
      const tick = () => {
        i += 1;
        document.title = i < full.length ? full.slice(0, i) + CARET : full;
        if (i < full.length) timer = window.setTimeout(tick, STEP);
      };
      tick();
    };

    const start = window.setTimeout(type, 60);
    const onVisible = () => document.visibilityState === "visible" && type();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearTimeout(start);
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      if (full) document.title = full;
    };
  }, [pathname]);

  return null;
}
