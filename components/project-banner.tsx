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
      ) : project.slug === "kivo" ? (
        <KivoBanner />
      ) : null}
    </div>
  );
}

const KIVO_MARK =
  "M10 3H22Q29 3 29 10V20Q29 27 22 27H13L5 31V25Q3 23 3 20V10Q3 3 10 3Z M10 11.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-3 0v-5a1.5 1.5 0 0 1 1.5-1.5Z M16 7.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-3 0V9a1.5 1.5 0 0 1 1.5-1.5Z M22 10a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-3 0v-8A1.5 1.5 0 0 1 22 10Z";

// Drawn in the same layout as the Finlio and Quarix OG images, sized in container units
function KivoBanner() {
  return (
    <div
      role="img"
      aria-label="Kivo: turns voice into clean text"
      className="banner-media absolute inset-0 flex flex-col bg-[#FBFAF9] px-[6.5cqw] py-[6cqw] text-[#121212]"
    >
      <div className="flex items-center gap-[1.6cqw]">
        <span className="flex size-[5.6cqw] items-center justify-center rounded-[1.4cqw] border border-[#F2F0ED] bg-white">
          <svg viewBox="0 0 32 32" className="size-[3.4cqw]" aria-hidden>
            <path fill="currentColor" fillRule="evenodd" d={KIVO_MARK} />
          </svg>
        </span>
        <span className="text-[2.7cqw] tracking-tight">Kivo</span>
      </div>

      <p className="mt-[5cqw] text-[6.4cqw] leading-[1.04] tracking-[-0.03em]">
        Turns voice into
        <br />
        <span className="text-[#5b5bd6]">clean</span> text.
      </p>

      <div className="mt-auto flex items-end justify-between gap-[3cqw]">
        <p className="max-w-[60cqw] text-[1.9cqw] leading-snug text-[#121212]/55">
          <span className="line-through decoration-[#121212]/30">um so</span> I think we should{" "}
          <span className="line-through decoration-[#121212]/30">uh</span> push the release to{" "}
          <span className="line-through decoration-[#121212]/30">Friday — no wait,</span>{" "}
          <span className="text-[#121212]">Thursday.</span>
        </p>
        <span className="flex shrink-0 items-center gap-[0.9cqw] rounded-full border border-[#ECEAE6] bg-white px-[1.8cqw] py-[0.9cqw] text-[1.8cqw]">
          <span className="size-[0.9cqw] rounded-full bg-[#5b5bd6]" />
          On-device
        </span>
      </div>
    </div>
  );
}
