"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, QuarixLogo } from "@/components/icons";
import { experience } from "@/content/experience";
import { cn } from "@/lib/utils";

// A plain list: the place and role on the left, the years on the right.
// Each row opens and closes its details (transitions.dev "Accordion"); the first starts open.
export function ExperienceList() {
  const [open, setOpen] = useState<string | null>(experience[0]?.org ?? null);
  const baseId = useId();

  return (
    <ol className="space-y-3">
      {experience.map((item, i) => {
        const current = item.end === "Present";
        const isOpen = open === item.org;
        const panelId = `${baseId}-${i}`;

        return (
          <li key={item.org}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : item.org)}
              className="group -mx-2 flex w-[calc(100%+1rem)] items-start justify-between gap-4 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 hover:bg-muted/70"
            >
              <span className="min-w-0">
                <span className="flex items-start gap-2 leading-6">
                  <span aria-hidden className="flex h-6 w-4 shrink-0 items-center justify-center text-foreground">
                    <Mark name={item.mark} />
                  </span>
                  {item.org}
                </span>
                <span className="block pl-6 text-muted-foreground">{item.role}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 leading-6">
                <span className="font-mono text-[0.8125rem] text-muted-foreground tabular-nums">
                  {item.start} – {current ? "Now" : item.end}
                </span>
                <ChevronDown
                  aria-hidden
                  className={cn(
                    "size-3.5 text-faint transition-transform duration-300 ease-[var(--ease-smooth-out)] group-hover:text-muted-foreground",
                    isOpen && "rotate-180",
                  )}
                />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-label={`${item.org} details`}
              className={cn("accordion-panel", isOpen && "is-open")}
              inert={!isOpen}
            >
              <div className="overflow-hidden">
                <ul className="list-disc space-y-1 pt-1 pb-2 pl-10 text-[0.8125rem] leading-relaxed text-muted-foreground marker:text-faint">
                  {item.lines.map((line) => (
                    <li key={line} className="pl-1">
                      {line}
                    </li>
                  ))}
                </ul>
                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mb-2 ml-6 inline-block text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    {new URL(item.href).hostname.replace(/^www\./, "")} ↗
                  </a>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Mark({ name }: { name: "bnry" | "quarix" | "hits" }) {
  if (name === "bnry") return <BnryLogo className="size-3.5" />;
  if (name === "quarix") return <QuarixLogo className="size-3.5" />;
  return <HindustanLogo className="size-4" />;
}
