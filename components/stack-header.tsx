import { Caveat } from "next/font/google";
import { TechIcon } from "@/components/tech-icon";
import { stack } from "@/content/stack";
import { cn } from "@/lib/utils";

// handwriting for the margin note; next/font serves it from this site, so no third party is asked
const hand = Caveat({ subsets: ["latin"], display: "swap" });

// the faces shown in the header; everything else in the stack is counted in the +N pill
const FEATURED = ["React", "TypeScript", "Next.js", "Tailwind", "Vercel", "Rust"];

const chip =
  "inline-flex h-6 items-center justify-center rounded-full border border-foreground/10 bg-surface ring-2 ring-background " +
  "transition-[margin] duration-200 ease-[var(--ease-snappy)] not-first:-ml-1.5 group-hover:not-first:ml-0.5";

// The Stack section's header: the title, a "what I use" note pointing at it, and an
// overlapping row of tool icons with a count of the rest. The full list sits below it.
export function StackHeader({ title }: { title: string }) {
  const featured = FEATURED.filter((name) => stack.includes(name));
  const rest = stack.length - featured.length;

  return (
    <div className="relative mb-4 flex items-center justify-between gap-4 border-b border-border pb-2.5">
      <div className="flex min-w-0 items-center gap-2.5 text-muted-foreground">
        <h2 className="text-[0.8125rem]">{title}</h2>
        {/* below lg there is no margin, so the note sits beside the title, pointing back at it */}
        <span aria-hidden className={cn(hand.className, "inline-flex items-center gap-1 text-[1.05rem] leading-none lg:hidden")}>
          <svg viewBox="0 0 24 14" className="stack-arrow h-3 w-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path pathLength="1" d="M22 10 C 16 2, 8 2, 3 8" />
            <path className="stack-arrow-head" pathLength="1" d="M8.6 5.9 L3 8 L4 2.1" />
          </svg>
          what I use
        </span>
      </div>

      {/* lg and up: a margin note, like a scribble beside the page */}
      <span
        aria-hidden
        className={cn(hand.className, "absolute right-[calc(100%+0.75rem)] bottom-2 hidden w-28 text-muted-foreground lg:block")}
      >
        <span className="block -rotate-6 pl-1 text-[1.4rem] leading-none">what I use</span>
        <svg viewBox="0 0 72 36" className="stack-arrow mt-1 ml-auto h-9 w-[4.5rem]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength="1" d="M10 2 C 8 20, 30 32, 66 20" />
          <path className="stack-arrow-head" pathLength="1" d="M57.1 18.5 L66 20 L59.8 26.6" />
        </svg>
      </span>

      <div aria-hidden className="group flex shrink-0 items-center">
        {featured.map((name) => (
          <span key={name} title={name} className={cn(chip, "size-6")}>
            <TechIcon name={name} className="size-3.5" />
          </span>
        ))}
        {rest > 0 && (
          <span className={cn(chip, "px-1.5 font-mono text-[0.6875rem] text-muted-foreground tabular-nums")}>+{rest}</span>
        )}
      </div>
    </div>
  );
}
