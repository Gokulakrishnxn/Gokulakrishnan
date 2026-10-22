"use client";

import { useEffect } from "react";
import { playSound } from "@/lib/sound";

// A soft tap on every link and button. Controls that already make their own sound
// (toggles, expanders, ⌘K, copy, reactions, submit) are skipped so nothing doubles up.
export function ClickSound() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest?.("a, button");
      if (!target || target.closest("[data-no-tap]")) return;
      if (target.hasAttribute("aria-pressed") || target.hasAttribute("aria-expanded")) return;
      if (target instanceof HTMLButtonElement && (target.disabled || target.type === "submit")) return;
      playSound("tap", { emphasis: "subtle" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
