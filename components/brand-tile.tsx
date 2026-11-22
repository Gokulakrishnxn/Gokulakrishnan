import { cn } from "@/lib/utils";

/** A logo sat in a small rounded tile, for list rows. Tilts when its row is hovered. */
export function BrandTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-border bg-surface text-foreground",
        "transition-transform duration-300 ease-[var(--mk-ease)] group-hover:-rotate-6 group-hover:scale-110",
        "[&>svg]:size-4 [&>img]:size-4",
        className,
      )}
    >
      {children}
    </span>
  );
}
