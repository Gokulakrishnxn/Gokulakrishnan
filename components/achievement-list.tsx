import { cn } from "@/lib/utils";

export type AchievementItem = {
  key: string;
  /** small icon shown inline, right before the title */
  icon: React.ReactNode;
  title: React.ReactNode;
  meta?: React.ReactNode;
  detail?: React.ReactNode;
  tags?: string[];
  date?: string;
  href?: string;
  /** anything extra under the row, e.g. a "read the paper" link */
  extra?: React.ReactNode;
};

// Shared row layout for Publications, Honors & Leadership and Certifications
export function AchievementList({ items }: { items: AchievementItem[] }) {
  return (
    <ol className="divide-y divide-border">
      {items.map((item) => {
        const Title = item.href ? "a" : "span";
        return (
          <li key={item.key} className="group py-4 first:pt-1 last:pb-1">
            <div className="flex items-start justify-between gap-4">
              <p className="min-w-0 text-sm leading-snug font-medium text-balance">
                <span
                  aria-hidden
                  className="mr-1.5 inline-flex size-[1em] translate-y-[0.14em] align-baseline transition-transform duration-300 ease-[var(--ease-snappy)] group-hover:-rotate-8 group-hover:scale-115 [&>svg]:size-full"
                >
                  {item.icon}
                </span>
                <Title
                  {...(item.href ? { href: item.href, target: "_blank", rel: "noreferrer", className: "link" } : {})}
                >
                  {item.title}
                </Title>
              </p>
              {item.date && (
                <span className="hidden shrink-0 pt-px font-mono text-xs text-muted-foreground tabular-nums sm:inline">
                  {item.date}
                </span>
              )}
            </div>
            {/* on phones the date moves under the title so the title gets the full width */}
            {item.date && (
              <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums sm:hidden">{item.date}</p>
            )}
            {item.meta && <p className="mt-1 text-[0.8125rem] text-muted-foreground">{item.meta}</p>}
            {item.detail && (
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{item.detail}</p>
            )}
            {item.tags && item.tags.length > 0 && (
              <p className={cn("mt-1.5 font-mono text-[0.6875rem] text-faint")}>{item.tags.join(" · ")}</p>
            )}
            {item.extra}
          </li>
        );
      })}
    </ol>
  );
}

// Hand-drawn blue swoosh under a phrase, drawn in from left to right
export function Marker({ children }: { children: React.ReactNode }) {
  return (
    <span className="swoosh">
      {children}
      <svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden className="swoosh-line">
        <path
          d="M2 8.5C22 5 46 3.6 70 4.4C88 5 104 6.4 118 4.2"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
