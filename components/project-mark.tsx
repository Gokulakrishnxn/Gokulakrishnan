import { FinlioLogo, KivoLogo, PeterOSLogo, QuarixLogo } from "@/components/icons";
import { cn } from "@/lib/utils";

const MARKS: Record<string, React.ComponentType<{ className?: string }>> = {
  finlio: FinlioLogo,
  kivo: KivoLogo,
  peteros: PeterOSLogo,
  quarix: QuarixLogo,
};

// Project logo as a bare single-colour mark in a hairline circle (no filled tile)
export function ProjectMark({ slug, className }: { slug: string; className?: string }) {
  const Mark = MARKS[slug];
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-border text-foreground",
        className,
      )}
    >
      {Mark && <Mark className="size-[45%]" />}
    </span>
  );
}
