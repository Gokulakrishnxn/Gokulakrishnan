"use client";

import { useEffect, useState } from "react";

// A tiny text-glyph bunny beside the clock: asleep "(- -)" from 10pm to 10am in Pondicherry.
// By day it drifts between blinking, sipping coffee and bobbing to music; a click skips ahead.
// Drawn from type characters and a few strokes, like a kaomoji.
function isNight(timeZone: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date()),
  );
  return hour >= 22 || hour < 10;
}

const ACTIVITIES = ["idle", "coffee", "music"] as const;
type Activity = (typeof ACTIVITIES)[number];

const EYES: Record<Activity, string> = { idle: "• •", coffee: "^ ^", music: "- -" };
const LABELS: Record<Activity, string> = {
  idle: "A bunny, awake",
  coffee: "A bunny, sipping coffee",
  music: "A bunny, listening to music",
};
const ACTIVITY_MS = 9_000;

export function FooterPet({ timeZone }: { timeZone: string }) {
  const [night, setNight] = useState<boolean | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const update = () => setNight(isNight(timeZone));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  useEffect(() => {
    if (night !== false) return;
    const id = window.setInterval(() => setStep((s) => s + 1), ACTIVITY_MS);
    return () => window.clearInterval(id);
  }, [night, step]);

  if (night === null) return <span className="inline-block size-8" aria-hidden />;

  const activity: Activity = ACTIVITIES[step % ACTIVITIES.length];
  const label = night ? "A bunny, asleep" : LABELS[activity];

  return (
    <span
      className="pet inline-block size-8 shrink-0 -translate-y-1.5 text-muted-foreground"
      data-state={night ? "asleep" : "awake"}
      data-activity={night ? undefined : activity}
      role="img"
      aria-label={label}
      title={night ? "Shh, it's night in Pondicherry" : label.replace("A bunny, ", "")}
      onClick={night ? undefined : () => setStep((s) => s + 1)}
    >
      <svg
        viewBox="0 0 40 40"
        className="size-full overflow-visible"
        fill="currentColor"
        fontFamily='ui-monospace, "SF Mono", Menlo, monospace'
        fontWeight={600}
      >
        <g className="pet-head">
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
            <tspan className="pet-eyes">{night ? "- -" : EYES[activity]}</tspan>)
          </text>
          {activity === "music" && !night && (
            // headphones: a band over the head, a cup at each side
            <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
              <path d="M5 26 C5 14, 27 14, 27 26" />
              <rect x="3.6" y="24" width="3" height="5" rx="1.2" fill="currentColor" />
              <rect x="25.4" y="24" width="3" height="5" rx="1.2" fill="currentColor" />
            </g>
          )}
        </g>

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

        {activity === "coffee" && !night && (
          <>
            {/* a small mug with a handle; it lifts for a sip now and then */}
            <g className="pet-mug" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M31 25 h6 v4.5 a2 2 0 0 1 -2 2 h-2 a2 2 0 0 1 -2 -2 Z" fill="currentColor" fillOpacity="0.25" />
              <path d="M37 26.2 h1 a1.6 1.6 0 0 1 0 3.2 h-1" />
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
              <path className="pet-steam" d="M33 22.5 c-1 -1.2 1 -2 0 -3.4" />
              <path className="pet-steam pet-steam-2" d="M35.4 22.5 c-1 -1.2 1 -2 0 -3.4" />
            </g>
          </>
        )}

        {activity === "music" && !night && (
          <>
            <text className="pet-note" x="29" y="22" fontSize="7">
              ♪
            </text>
            <text className="pet-note pet-note-2" x="31" y="17" fontSize="6">
              ♫
            </text>
          </>
        )}
      </svg>
    </span>
  );
}
