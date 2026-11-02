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

      <div className="mt-10">
        <ProjectList />
      </div>
    </div>
  );
}
