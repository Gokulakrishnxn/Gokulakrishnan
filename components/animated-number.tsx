"use client";

import { cn } from "@/lib/utils";

// transitions.dev "Number pop-in": remounting on change replays the digit stagger
export function AnimatedNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const chars = value.toLocaleString("en-US").split("");
  let digit = 0;

  return (
    <span
      key={value}
      className={cn("t-digit-group is-animating tabular-nums", className)}
      aria-label={value.toLocaleString("en-US")}
    >
      {chars.map((char, i) => (
        <span
          key={i}
          aria-hidden
          className="t-digit"
          style={{ "--i": /\d/.test(char) ? digit++ : digit } as React.CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  );
}
