"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Marks every [data-reveal] element with data-seen the first time it is on screen. CSS does the rest. */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.setAttribute("data-seen", ""); io.unobserve(e.target); }
    }, { threshold: 0.2 });
    document.querySelectorAll("[data-reveal]:not([data-seen])").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
