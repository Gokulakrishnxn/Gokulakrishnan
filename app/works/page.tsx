import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectBanner } from "@/components/project-banner";
import { ProjectLinks } from "@/components/project-links";
import { ProjectMark } from "@/components/project-mark";
import { Section } from "@/components/section";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Works",
  description: "Products, tools and a studio I've built and am building.",
  alternates: alternates("/works"),
};

export default function WorksPage() {
  return (
    <>
      <Section>
        <h1>Works</h1>
        <p className="mt-1 text-muted-foreground">
          Products, tools and a studio I&apos;ve built and am building.
        </p>
      </Section>

      <ul className="mt-12 space-y-14">
        {projects.map((project, i) => (
          <li
            key={project.slug}
            id={project.slug}
            className="t-reveal scroll-mt-24"
            style={{ "--d": `${80 + i * 70}ms` } as React.CSSProperties}
          >
            {/* the title link stretches over the card; the icon links sit above it */}
            <article className="work-card group relative">
              <div className="relative">
                <ProjectBanner project={project} priority={i === 0} />
                <span className="work-card-cta absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-xs text-background shadow-lg">
                  View project
                  <ArrowRight className="size-3.5" />
                </span>
              </div>

              <div className="mt-4 flex items-start gap-3">
                <ProjectMark slug={project.slug} className="size-8" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-[0.875rem] font-medium tracking-[-0.01em] transition-opacity duration-150 group-hover:opacity-60">
                      <Link
                        href={`/works/${project.slug}`}
                        className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                      >
                        {project.name}
                      </Link>
                    </h2>
                    <div className="relative z-10 flex shrink-0 items-center gap-3">
                      <span className="font-mono text-xs text-muted-foreground">{project.year}</span>
                      <ProjectLinks project={project} size="sm" />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{project.description}</p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full bg-muted px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
