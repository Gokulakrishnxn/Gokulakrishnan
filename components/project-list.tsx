"use client";

import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ClipyLogo, FinlioLogo, KivoLogo, PeterOSLogo, QuarixLogo } from "@/components/icons";
import { TechIcon } from "@/components/tech-icon";
import { projects, type Project } from "@/content/projects";
import { cn } from "@/lib/utils";

const LOGOS: Record<Project["slug"], React.ComponentType<{ className?: string }>> = {
  finlio: FinlioLogo,
  kivo: KivoLogo,
  clipy: ClipyLogo,
  peteros: PeterOSLogo,
  quarix: QuarixLogo,
};

// One row per project, like the blog list; a row opens to why I built it, the stack
// and links (transitions.dev "Accordion"). The first starts open, or the one in the URL hash.
export function ProjectList() {
  const [open, setOpen] = useState<string | null>(projects[0]?.slug ?? null);
  const baseId = useId();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the hash is only readable on the client
    if (projects.some((p) => p.slug === hash)) setOpen(hash);
  }, []);

  return (
    <ul className="divide-y divide-border border-y border-border">
      {projects.map((project, i) => {
        const Logo = LOGOS[project.slug];
        const isOpen = open === project.slug;
        const panelId = `${baseId}-${i}`;

        return (
          <li key={project.slug} id={project.slug} className="scroll-mt-24">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : project.slug)}
              className="group -mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-3.5 text-left transition-colors duration-150 hover:bg-muted/70"
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground"
              >
                <Logo className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{project.name}</span>
                <span className="block truncate text-[0.8125rem] text-muted-foreground">{project.tagline}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[0.8125rem] text-muted-foreground tabular-nums">{project.year}</span>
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
              aria-label={`${project.name} details`}
              className={cn("accordion-panel", isOpen && "is-open")}
              inert={!isOpen}
            >
              <div className="overflow-hidden">
                <div className="space-y-4 pb-5 pl-11 text-[0.875rem]">
                  <p>{project.description}</p>

                  <div>
                    <p className="text-[0.8125rem] text-faint">Why I built it</p>
                    <p className="mt-1 text-muted-foreground">{project.why}</p>
                  </div>

                  <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-2 text-[0.8125rem]">
                    <dt className="text-faint">{project.stack.label}</dt>
                    <dd>
                      <ul className="flex flex-wrap gap-x-3.5 gap-y-1.5">
                        {project.stack.items.map((name) => (
                          <li key={name} className="inline-flex items-center gap-1.5 text-foreground/85">
                            <TechIcon name={name} />
                            {name}
                          </li>
                        ))}
                      </ul>
                    </dd>
                    {project.status && (
                      <>
                        <dt className="text-faint">Status</dt>
                        <dd className="text-muted-foreground">{project.status}</dd>
                      </>
                    )}
                    <dt className="text-faint">Links</dt>
                    <dd className="flex flex-wrap gap-x-4">
                      {project.links.map((link) => (
                        <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="link">
                          {link.kind === "github" ? "GitHub" : new URL(link.href).host.replace(/^www\./, "")} ↗
                        </a>
                      ))}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
