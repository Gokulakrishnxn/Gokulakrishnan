import Link from "next/link";
import type { Metadata } from "next";
import { ProjectList } from "@/components/project-list";
import { alternates } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've built and am building, why I built them, and what they run on.",
  alternates: alternates("/projects"),
};

export default function ProjectsPage() {
  return (
    <div className="t-reveal">
      <h1 className="text-[0.9375rem] font-medium">Projects</h1>
      <p className="mt-1 text-muted-foreground">Things I&apos;ve built and am building, and why.</p>

      <section className="mt-8">
        <h2 className="mb-2 text-xs text-muted-foreground">Apps</h2>
        <Link href="/projects/clipy" className="group flex items-center justify-between rounded-xl border border-border px-4 py-3 transition-colors hover:bg-muted">
          <span><span className="block font-medium">Clipy</span><span className="text-[0.8125rem] text-muted-foreground">A macOS clipboard sorted into text, images and links, with offline smart actions.</span></span>
          <span aria-hidden className="ml-3">→</span>
        </Link>
      </section>

      <div className="mt-10">
        <ProjectList />
      </div>
    </div>
  );
}
