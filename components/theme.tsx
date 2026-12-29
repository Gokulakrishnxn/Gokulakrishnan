"use client";

import { useLayoutEffect, useSyncExternalStore, type MouseEvent } from "react";
import { switchSound } from "@/lib/switch-sound";
import { PAPER, type Theme } from "@/lib/theme";

const root = () => document.documentElement;
const current = (): Theme => (root().dataset.theme === "dark" ? "dark" : "light");
const saved = (): Theme => { try { return localStorage.getItem("theme") === "dark" ? "dark" : "light"; } catch { return current(); } };

function apply(theme: Theme) {
  if (theme === "dark") root().dataset.theme = "dark"; else delete root().dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PAPER[theme]);
}

function subscribe(changed: () => void) {
  const mo = new MutationObserver(changed);
  mo.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/** Keeps the phone's browser bar and any other open tabs on the same theme. */
export function ThemeSync() {
  useLayoutEffect(() => {
    apply(saved());
    const other = (e: StorageEvent) => { if (e.key === "theme") apply(saved()); };
    addEventListener("storage", other);
    return () => removeEventListener("storage", other);
  }, []);
  return null;
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    switchSound(next === "light");
    try { localStorage.setItem("theme", next); } catch { /* Private windows: the choice lasts until reload. */ }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(next);
    const b = e.currentTarget.getBoundingClientRect();
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const s = root().style;
    s.setProperty("--x", `${x}px`);
    s.setProperty("--y", `${y}px`);
    s.setProperty("--r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    // Skipped when the tab is hidden; the theme still changes.
    document.startViewTransition(() => apply(next)).ready.catch(() => {});
  };

  return (
    <button type="button" className="theme" onClick={toggle} aria-pressed={theme === "dark"} aria-label="Dark theme" title={theme === "dark" ? "Switch to light" : "Switch to dark"}>
      <svg className="sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2v2M12 20v2M4.930 4.930l1.410 1.410M17.660 17.660l1.410 1.410M2 12h2M20 12h2M6.340 17.660l-1.410 1.410M19.070 4.930l-1.410 1.410" />
      </svg>
      <svg className="moon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
        <path d="M20.800 13.400A9 9 0 1 1 10.600 3.200a7 7 0 0 0 10.200 10.200Z" />
      </svg>
    </button>
  );
}
