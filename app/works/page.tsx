import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/section";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Works",
  description: "Things I've built and am building.",
};

export default function WorksPage() {
  return (
    <>
      <Section>
        <h1>Works</h1>
        <p className="mt-1 text-muted-foreground">Things I&apos;ve built and am building.</p>
      </Section>

      <Section delay={50} className="mt-10">
        <ul className="space-y-3">
          {projects.map((project, i) => (
            <li
              key={project.slug}
              id={project.slug}
              className="t-reveal scroll-mt-24"
              style={{ "--d": `${100 + i * 50}ms` } as React.CSSProperties}
            >
              <a
                href={project.href}
                target="_blank"
                rel="noreferrer"
                className="group block rounded-xl border border-border bg-surface p-4 transition-[transform,box-shadow] duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-[0.9375rem]">
                    {project.name}
                    <span className="ml-2 text-muted-foreground">{project.tagline}</span>
                  </h2>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{project.description}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-muted px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
