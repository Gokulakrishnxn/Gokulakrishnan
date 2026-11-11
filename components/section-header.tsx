import type { ReactNode } from "react";
import { Caveat } from "next/font/google";
import { cn } from "@/lib/utils";

// handwriting for the margin notes; next/font serves it from this site, so no third party is asked
const hand = Caveat({ subsets: ["latin"], display: "swap" });

export type HeaderChip = {
  /** the tooltip, e.g. "React" */
  label: string;
  icon: ReactNode;
  /** a wordmark that needs a pill instead of a circle */
  wide?: boolean;
};

const chip =
  "inline-flex h-6 items-center justify-center rounded-full border border-foreground/10 bg-surface ring-2 ring-background " +
  "transition-[margin] duration-200 ease-[var(--ease-snappy)] not-first:-ml-1.5 group-hover:not-first:ml-0.5";

// A section's header: the title, a handwritten note pointing at it, and an overlapping row
// of icons (with a count of the rest) on the right. The section's full content sits below it.
export function SectionHeader({
  title,
  note,
  chips,
  rest = 0,
  side = "left",
}: {
  title: string;
  note: string;
  chips: HeaderChip[];
  rest?: number;
  /** which margin the note sits in on wide screens; on the right its arrow is mirrored */
  side?: "left" | "right";
}) {
  const right = side === "right";
  return (
    <div className="relative mb-4 flex items-center justify-between gap-4 border-b border-border pb-2.5">
      <div className="flex min-w-0 items-center gap-2.5 text-muted-foreground">
        <h2 className="text-[0.8125rem]">{title}</h2>
        {/* below lg there is no margin, so the note sits beside the title, pointing back at it */}
        <span aria-hidden className={cn(hand.className, "inline-flex items-center gap-1 text-[1.05rem] whitespace-nowrap lg:hidden")}>
          <svg viewBox="0 0 24 14" className="stack-arrow h-3 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path pathLength="1" d="M22 10 C 16 2, 8 2, 3 8" />
            <path className="stack-arrow-head" pathLength="1" d="M8.6 5.9 L3 8 L4 2.1" />
          </svg>
          {note}
        </span>
      </div>

      {/* lg and up: a margin note, like a scribble beside the page */}
      <span
        aria-hidden
        className={cn(
          hand.className,
          "absolute bottom-2 hidden w-max text-muted-foreground lg:block",
          right ? "left-[calc(100%+0.75rem)]" : "right-[calc(100%+0.75rem)]",
        )}
      >
        <span className={cn("block text-[1.4rem] leading-none whitespace-nowrap", right ? "rotate-3 pr-1 text-right" : "-rotate-6 pl-1")}>
          {note}
        </span>
        <svg
          viewBox="0 0 72 36"
          className={cn("stack-arrow mt-1 h-9 w-[4.5rem]", right ? "mr-auto -scale-x-100" : "ml-auto")}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path pathLength="1" d="M10 2 C 8 20, 30 32, 66 20" />
          <path className="stack-arrow-head" pathLength="1" d="M57.1 18.5 L66 20 L59.8 26.6" />
        </svg>
      </span>

      <div aria-hidden className="group flex shrink-0 items-center">
        {chips.map((c) => (
          <span key={c.label} title={c.label} className={cn(chip, c.wide ? "px-2" : "size-6")}>
            {c.icon}
          </span>
        ))}
        {rest > 0 && (
          <span className={cn(chip, "px-1.5 font-mono text-[0.6875rem] text-muted-foreground tabular-nums")}>+{rest}</span>
        )}
      </div>
    </div>
  );
}
