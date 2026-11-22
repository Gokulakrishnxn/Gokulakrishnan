"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

declare global {
  interface Window {
    /** the page's Lenis instance (window.lenis is Lenis's own info object) */
    smoothScroll?: Lenis;
  }
}

/**
 * Smooth, fast page scrolling (Lenis). A high lerp keeps it responsive rather than floaty;
 * touch keeps the native feel. Off for reduced motion. Anything scrollable inside the page
 * (menus, code blocks) should carry `data-lenis-prevent`.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.14, // higher = snappier catch-up
      wheelMultiplier: 1.15, // a little more distance per wheel tick
      smoothWheel: true,
      syncTouch: false, // phones keep their own momentum scrolling
      anchors: { offset: -72 }, // in-page #links glide too, clear of the pill nav
    });
    window.smoothScroll = lenis;

    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      if (window.smoothScroll === lenis) window.smoothScroll = undefined;
    };
  }, []);

  return null;
}
