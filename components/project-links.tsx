import { Globe } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/utils";

// GitHub and website as icon buttons that open in a new tab
export function ProjectLinks({
  project,
  size = "md",
  className,
}: {
  project: Project;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {project.links.map((link) => {
        const github = link.kind === "github";
        const label = github ? `${project.name} on GitHub` : `${project.name} website`;
        const host = new URL(link.href).hostname.replace(/^www\./, "");
        return (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            title={github ? "GitHub" : host}
            className={cn(
              "inline-flex items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-[color,border-color,transform] duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5 hover:border-foreground/20 hover:text-foreground",
              size === "sm" ? "size-8" : "size-10",
            )}
          >
            {github ? (
              <GitHubIcon className={size === "sm" ? "size-3.5" : "size-[18px]"} />
            ) : (
              <Globe className={size === "sm" ? "size-3.5" : "size-[18px]"} strokeWidth={1.9} />
            )}
          </a>
        );
      })}
    </div>
  );
}
