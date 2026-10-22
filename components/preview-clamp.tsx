"use client";

import { useEffect } from "react";

const EDGE = 12;

// Hover cards are centred on their link; near the screen edge, slide them back inside
export function PreviewClamp() {
  useEffect(() => {
    const onOver = (event: PointerEvent) => {
      const preview = (event.target as HTMLElement).closest?.(".preview");
      const card = preview?.querySelector<HTMLElement>(".preview-card");
      if (!preview || !card) return;
      const link = preview.getBoundingClientRect();
      const half = card.offsetWidth / 2;
      const center = link.left + link.width / 2;
      const shift =
        Math.max(0, EDGE + half - center) - Math.max(0, center + half - (window.innerWidth - EDGE));
      card.style.setProperty("--shift", `${shift}px`);
    };
    document.addEventListener("pointerover", onOver);
    return () => document.removeEventListener("pointerover", onOver);
  }, []);
  return null;
}
