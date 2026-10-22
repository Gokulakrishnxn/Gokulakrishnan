"use client";

import { useId, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, QuarixLogo } from "@/components/icons";
import { experience } from "@/content/experience";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

// Timeline of roles; each row expands to its details (transitions.dev "Accordion")
export function ExperienceList() {
  const [open, setOpen] = useState<string | null>(experience[0]?.org ?? null);
  const baseId = useId();

  return (
    <ol className="relative">
      {experience.map((item, i) => {
        const isOpen = open === item.org;
        const panelId = `${baseId}-${i}`;
        const current = item.end === "Present";
        const last = i === experience.length - 1;

        return (
          <li key={item.org} className="relative grid grid-cols-[2rem_1fr] gap-x-3.5">
            {/* timeline rail: logo is the node, a hairline runs to the next one */}
            <div className="relative flex justify-center">
              {!last && (
                <span aria-hidden className="absolute top-[2.75rem] bottom-0 w-px bg-border" />
              )}
              <span className="relative mt-3 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground">
                <Mark name={item.mark} />
              </span>
              {current && (
                <span
                  aria-hidden
                  className="absolute top-3 right-0 size-2.5 rounded-full border-2 border-background bg-[#30a14e]"
                />
              )}
            </div>

            <div className={cn("min-w-0", !last && "pb-3")}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => {
                  playSound(isOpen ? "close" : "open", { emphasis: "subtle" });
                  setOpen(isOpen ? null : item.org);
                }}
                className="group -mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-lg px-2 py-2.5 text-left transition-colors duration-150 hover:bg-muted/70"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm">{item.org}</span>
                  <span className="block text-sm text-muted-foreground">{item.role}</span>
                  {/* on phones the dates sit under the role so the name gets the full width */}
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground tabular-nums sm:hidden">
                    {item.start} – {item.end}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 pt-0.5">
                  <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:inline">
                    {item.start} – {item.end}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 text-faint transition-transform duration-300 ease-[var(--ease-smooth-out)] group-hover:text-muted-foreground",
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
                  <ul className="space-y-1.5 pt-1 pb-3 text-sm text-muted-foreground">
                    {item.lines.map((line) => (
                      <li
                        key={line}
                        className="relative pl-4 before:absolute before:left-0 before:text-faint before:content-['–']"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                  {item.href && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mb-3 inline-flex items-center gap-1 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {new URL(item.href).hostname.replace(/^www\./, "")}
                      <ArrowUpRight className="size-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Mark({ name }: { name: "bnry" | "quarix" | "hits" }) {
  if (name === "bnry") return <BnryLogo className="size-4" />;
  if (name === "quarix") return <QuarixLogo className="size-[0.9rem]" />;
  return <HindustanLogo className="size-[1.4rem]" />;
}
