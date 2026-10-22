import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectBanner } from "@/components/project-banner";
import { Section } from "@/components/section";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Works",
  description: "Products, tools and a studio I've built and am building.",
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
            <Link href={`/works/${project.slug}`} className="work-card group block">
              <div className="relative">
                <ProjectBanner project={project} priority={i === 0} />
                <span className="work-card-cta absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-xs text-background shadow-lg">
                  View project
                  <ArrowRight className="size-3.5" />
                </span>
              </div>

              <div className="mt-4 flex items-start gap-3">
                <Image
                  src={project.logo}
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 shrink-0 rounded-lg border border-border bg-white object-contain"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="text-[0.875rem] font-medium tracking-[-0.01em] transition-opacity duration-150 group-hover:opacity-60">
                      {project.name}
                    </h2>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">
                      {project.year}
                    </span>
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
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
