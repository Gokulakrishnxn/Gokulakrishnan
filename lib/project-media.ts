import type { Project } from "@/content/projects";

// App icon for each project (shown in Building and on its page)
export const projectIcon: Record<Project["slug"], string> = {
  finlio: "/logos/apps/finlio.png",
  kivo: "/logos/apps/kivo.svg",
  clipy: "/clipy/icon.svg",
  tidy: "/logos/apps/tidy.png",
  jobs: "/logos/apps/jobs.svg",
  peteros: "/logos/apps/kivo.svg", // not shown anywhere yet; PeterOS has its own site
  quarix: "/logos/apps/quarix.svg",
};

// Wide preview image (1200×630) for the top of a project's page, where one exists
export const projectBanner: Partial<Record<Project["slug"], string>> = {
  finlio: "/works/finlio.png",
  kivo: "/works/kivo.svg",
  quarix: "/works/quarix.png",
};

// Projects that get the shared landing page. Clipy has its own page; PeterOS has its own site.
export const landingSlugs: Project["slug"][] = ["finlio", "kivo", "tidy", "jobs", "quarix"];

/** Where a project's name links to from the home page */
export function projectHref(slug: Project["slug"]) {
  if (slug === "clipy") return "/projects/clipy";
  if (landingSlugs.includes(slug)) return `/projects/${slug}`;
  return undefined;
}
