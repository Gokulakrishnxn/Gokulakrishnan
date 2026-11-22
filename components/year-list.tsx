import Link from "next/link";
import { formatDayMonth } from "@/lib/site";

export type YearListItem = {
  key: string;
  title: string;
  href: string;
  date: string;
  meta?: string;
  right?: string;
  external?: boolean;
  /** small accent label after the title, like benji.org's "New" */
  badge?: string;
};

// benji.org writing list: year column, title, dd/mm on the right
export function YearList({ items }: { items: YearListItem[] }) {
  const groups = new Map<string, YearListItem[]>();
  for (const item of [...items].sort((a, b) => b.date.localeCompare(a.date))) {
    const year = item.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), item]);
  }

  return (
    <ul>
      {[...groups].map(([year, group]) => (
        <li key={year} className="flex border-b border-border last:border-b-0">
          <span className="w-[3.25rem] shrink-0 py-3 text-sm text-muted-foreground sm:w-[9rem]">
            {year}
          </span>
          <ul className="min-w-0 flex-1">
            {group.map((item) => (
              <li key={item.key} className="border-b border-border last:border-b-0">
                <Link
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-baseline justify-between gap-4 py-3 text-sm"
                >
                  <span className="min-w-0 transition-opacity duration-150 group-hover:opacity-60 sm:truncate">
                    {item.title}
                    {item.badge && (
                      <span className="ml-2 text-[0.8125rem] text-[var(--mk-accent)]">{item.badge}</span>
                    )}
                    {item.meta && (
                      <span className="ml-2 hidden text-muted-foreground sm:inline">
                        {item.meta}
                      </span>
                    )}
                  </span>
                  <time className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                    {item.right ?? formatDayMonth(item.date)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
