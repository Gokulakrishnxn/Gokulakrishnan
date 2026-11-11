"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronsDownUp, ChevronsUpDown, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";

export type TimelineItem = {
  key: string;
  /** the logo inside the rounded tile */
  icon: ReactNode;
  title: string;
  /** the line under the title, split by thin dividers: dates, role, venue… */
  meta: ReactNode[];
  /** bullets shown when the entry is open */
  details?: ReactNode[];
  /** pills under the entry; always visible */
  tags?: string[];
  /** a paper opens with a paperclip, a website with an arrow */
  link?: { href: string; label: string; kind: "paper" | "site" };
};

// Entries with a logo tile, a meta line, bullets and tags.
// The title row opens and closes the bullets (transitions.dev "Accordion"); the first starts open.
export function TimelineList({ items }: { items: TimelineItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.details?.length ? items[0].key : null);
  const baseId = useId();

  return (
    <ol>
      {items.map((item, i) => {
        const hasDetails = !!item.details?.length;
        const isOpen = hasDetails && open === item.key;
        const panelId = `${baseId}-${i}`;
        const toggle = () => setOpen(isOpen ? null : item.key);
        const Chevrons = isOpen ? ChevronsDownUp : ChevronsUpDown;
        const LinkIcon = item.link?.kind === "paper" ? Paperclip : ArrowUpRight;

        return (
          <li key={item.key} className="relative border-b border-border py-4 pl-11 first:pt-1 last:border-b-0 last:pb-1">
            {/* the logo tile */}
            <span
              aria-hidden
              className="absolute top-4 left-0 flex size-7 items-center justify-center rounded-lg border border-foreground/10 bg-surface text-foreground shadow-xs in-[li:first-child]:top-1"
            >
              {item.icon}
            </span>

            <div className="flex items-start gap-2">
              <button
                type="button"
                disabled={!hasDetails}
                aria-expanded={hasDetails ? isOpen : undefined}
                aria-controls={hasDetails ? panelId : undefined}
                onClick={toggle}
                className="group min-w-0 flex-1 text-left disabled:cursor-default"
              >
                <span className="block pt-0.5 leading-6 text-foreground">{item.title}</span>
                {/* each part carries a divider on its left; the row is pulled left and clipped,
                    so a divider that would start a wrapped line is hidden */}
                <span className="mt-1 block overflow-hidden">
                  <span className="-ml-[calc(1.25rem+1px)] flex flex-wrap items-center gap-y-1.5 text-[0.8125rem] leading-4 text-muted-foreground tabular-nums">
                    {item.meta.map((part, j) => (
                      <span key={j} className="ml-2.5 border-l border-foreground/15 pl-2.5">
                        {part}
                      </span>
                    ))}
                  </span>
                </span>
              </button>

              <span className="flex shrink-0 items-center">
                {item.link && (
                  <a
                    href={item.link.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.link.label}
                    title={item.link.label}
                    className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    <LinkIcon className="size-4" />
                  </a>
                )}
                {hasDetails && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    onClick={toggle}
                    className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    <Chevrons className="size-4" />
                  </button>
                )}
              </span>
            </div>

            {hasDetails && (
              <div
                id={panelId}
                role="region"
                aria-label={`${item.title} details`}
                className={cn("accordion-panel", isOpen && "is-open")}
                inert={!isOpen}
              >
                <div className="overflow-hidden">
                  <ul className="list-disc space-y-1.5 pt-3 pl-5 text-[0.875rem] leading-relaxed text-foreground/85 marker:text-faint">
                    {item.details!.map((line, j) => (
                      <li key={j} className="pl-1">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {item.tags && item.tags.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-foreground/10 bg-surface px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}
