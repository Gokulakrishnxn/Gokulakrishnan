import Image from "next/image";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/utils";

// 1200×630, the open-graph ratio every banner shares
export function ProjectBanner({
  project,
  priority,
  className,
}: {
  project: Project;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[1200/630] w-full overflow-hidden rounded-2xl border border-border bg-muted [container-type:inline-size]",
        className,
      )}
    >
      {project.banner ? (
        <Image
          src={project.banner}
          alt={`${project.name}: ${project.tagline}`}
          fill
          sizes="(min-width: 768px) 640px, 100vw"
          priority={priority}
          className="banner-media object-cover"
        />
      ) : null}
    </div>
  );
}
