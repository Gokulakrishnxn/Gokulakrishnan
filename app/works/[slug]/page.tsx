import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProjectBanner } from "@/components/project-banner";
import { ProjectLinks } from "@/components/project-links";
import { ProjectMark } from "@/components/project-mark";
import { getPost } from "@/content/posts";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/works/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: `${project.name}: ${project.tagline}`,
    description: project.description,
    alternates: alternates(`/works/${project.slug}`),
    openGraph: project.banner ? { images: [project.banner] } : undefined,
  };
}

export default function ProjectPage({ params }: PageProps<"/works/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: { params: PageProps<"/works/[slug]">["params"] }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];
  const post = project.post ? getPost(project.post) : undefined;
  const reveal = (d: number) => ({ "--d": `${d}ms` }) as React.CSSProperties;

  const meta = [
    { label: "Role", value: project.role },
    { label: "Year", value: project.year },
    { label: "Status", value: project.status },
    { label: "Stack", value: project.tags.join(", ") },
  ];

  return (
    <article>
      <Link
        href="/works"
        className="t-reveal -my-1.5 inline-flex min-h-8 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Works
      </Link>

      <header className="t-reveal mt-8 flex items-center gap-3.5" style={reveal(40)}>
        <ProjectMark slug={project.slug} className="size-11" />
        <div className="min-w-0">
          <h1 className="text-[0.875rem] font-medium tracking-[-0.01em]">{project.name}</h1>
          <p className="text-muted-foreground">{project.tagline}</p>
        </div>
      </header>

      <div className="t-reveal mt-8" style={reveal(80)}>
        <ProjectBanner project={project} priority />
      </div>

      <dl className="t-reveal mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-b border-border pb-8 sm:grid-cols-4" style={reveal(120)}>
        {meta.map((item) => (
          <div key={item.label}>
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className="mt-0.5 text-sm">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="t-reveal mt-8 space-y-4" style={reveal(160)}>
        {project.overview.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <div className="t-reveal mt-10 flex flex-wrap items-center gap-2" style={reveal(200)}>
        <ProjectLinks project={project} />
        {post && (
          <Link
            href={`/blog/${post.slug}`}
            className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm transition-colors duration-150 hover:bg-muted"
          >
            Read the story
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      <Link
        href={`/works/${next.slug}`}
        className="work-card group mt-16 flex items-center gap-4 rounded-2xl border border-border bg-surface p-3"
      >
        <div className="w-32 shrink-0 sm:w-40">
          <ProjectBanner project={next} className="rounded-lg" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Next project</p>
          <p className="mt-0.5 text-sm transition-opacity duration-150 group-hover:opacity-60">
            {next.name}
          </p>
          <p className="truncate text-[0.8125rem] text-muted-foreground">{next.tagline}</p>
        </div>
        <ArrowRight className="mr-2 size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
