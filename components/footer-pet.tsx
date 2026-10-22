"use client";

import { useEffect, useState } from "react";

// A tiny text-glyph bunny beside the clock: asleep "(- -)" at night in Pondicherry,
// awake "(• •)" and blinking by day. Drawn from type characters, like a kaomoji.
function isNight(timeZone: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date()),
  );
  return hour >= 23 || hour < 7;
}

export function FooterPet({ timeZone }: { timeZone: string }) {
  const [night, setNight] = useState<boolean | null>(null);

  useEffect(() => {
    const update = () => setNight(isNight(timeZone));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  if (night === null) return <span className="inline-block size-8" aria-hidden />;

  return (
    <span
      className="pet inline-block size-8 shrink-0 -translate-y-1.5 text-muted-foreground"
      data-state={night ? "asleep" : "awake"}
      role="img"
      aria-label={night ? "A bunny, asleep" : "A bunny, awake"}
      title={night ? "Shh, it's night in Pondicherry" : "Awake"}
    >
      <svg
        viewBox="0 0 40 40"
        className="size-full overflow-visible"
        fill="currentColor"
        fontFamily='ui-monospace, "SF Mono", Menlo, monospace'
        fontWeight={600}
      >
        {/* ears: two arches, leaning like a sleepy rabbit */}
        <g transform="rotate(-12 18 15)">
          <text className="pet-ear pet-ear-l" x="11.5" y="19" fontSize="11">
            ∩
          </text>
          <text className="pet-ear pet-ear-r" x="18.5" y="19" fontSize="11">
            ∩
          </text>
        </g>
        {/* face */}
        <text x="5.5" y="31" fontSize="10" letterSpacing="-0.5">
          (
          <tspan className="pet-eyes">{night ? "- -" : "• •"}</tspan>)
        </text>
        {night && (
          <>
            <text className="pet-z pet-z1" x="27" y="15" fontSize="5.5">
              z
            </text>
            <text className="pet-z pet-z2" x="29" y="10" fontSize="4.5">
              z
            </text>
            <text className="pet-z pet-z3" x="31" y="5" fontSize="3.5">
              z
            </text>
          </>
        )}
      </svg>
    </span>
  );
}
