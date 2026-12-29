"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

const BEFORE = [..."Gokula"];
const AFTER = [..."rishnan"];

/**
 * The name beside every page. Scroll, and the letters leave until only the
 * arms of the second "k" remain, which already look like a back arrow.
 */
export function FoldName() {
  const [folded, setFolded] = useState(false);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    const wide = matchMedia("(min-width: 1001px)");
    const update = () => setFolded(wide.matches && scrollY > 36);
    update();
    addEventListener("scroll", update, { passive: true });
    wide.addEventListener("change", update);
    return () => {
      removeEventListener("scroll", update);
      wide.removeEventListener("change", update);
    };
  }, []);

  const letter = (char: string, distance: number, side: number) => (
    <span key={`${side}${distance}`} style={{ "--d": distance, "--n": 7, "--s": side } as CSSProperties}>{char}</span>
  );

  return (
    <Link
      href="/"
      className="fold"
      aria-label="Gokulakrishnan, back to home"
      data-folded={(folded && !peek) || undefined}
      data-peek={(folded && peek) || undefined}
      style={{ "--glide": "44px" } as CSSProperties}
      onPointerEnter={() => setPeek(true)}
      onPointerLeave={() => setPeek(false)}
      onFocus={() => setPeek(true)}
      onBlur={() => setPeek(false)}
    >
      {BEFORE.map((c, i) => letter(c, BEFORE.length - i, 1))}
      <svg className="k" viewBox="0 0 7.6 20" fill="none" stroke="currentColor" strokeWidth="1.32" aria-hidden>
        <path className="stem" d="M1.45 15.1V4.6" />
        <path className="arms" d="M6.7 7.7 2.1 11.5 6.9 15.1" vectorEffect="non-scaling-stroke" />
      </svg>
      {AFTER.map((c, i) => letter(c, i + 1, -1))}
    </Link>
  );
}
