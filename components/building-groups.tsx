import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type BuildingItem = {
  name: string;
  /** app icon in /public */
  icon: string;
  href?: string;
  tagline?: string;
};

export type BuildingGroup = { label: string; items: BuildingItem[] };

// rows longer than this show the rest as stacked icons in a "+N" pill
const MAX_VISIBLE = 5;

function Tile({ item, className }: { item: BuildingItem; className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-block size-6 shrink-0 overflow-hidden rounded-[7px] bg-muted ring-1 ring-black/10 dark:ring-white/12",
        className,
      )}
    >
      <Image src={item.icon} alt="" fill sizes="24px" className="object-cover" />
    </span>
  );
}

/**
 * "Building": one row per group. A small mono label on the left, then each item as an
 * app-icon tile and its name, wrapping. Long rows collapse into a "+N" pill.
 */
export function BuildingGroups({ groups }: { groups: BuildingGroup[] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-[8.5rem_1fr] sm:gap-y-3.5">
      {groups.map((group) => {
        const shown = group.items.slice(0, MAX_VISIBLE);
        const rest = group.items.slice(MAX_VISIBLE);
        return (
          <div key={group.label} className="contents">
            <dt className="pt-[3px] font-mono text-[0.75rem] uppercase tracking-[0.08em] text-muted-foreground">
              {group.label}
            </dt>
            <dd className="m-0 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {shown.map((item) => {
                const external = item.href?.startsWith("http");
                const inner = (
                  <>
                    <Tile
                      item={item}
                      className="transition-transform duration-300 ease-[var(--mk-ease)] group-hover:-rotate-6 group-hover:scale-110"
                    />
                    <span className="transition-colors duration-150 group-hover:text-foreground">{item.name}</span>
                  </>
                );
                const cls =
                  "group inline-flex items-center gap-2 text-[0.875rem] text-foreground/75 outline-offset-4";
                return item.href ? (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={item.tagline}
                    className={cls}
                    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {inner}
                  </Link>
                ) : (
                  <span key={item.name} title={item.tagline} className={cls}>
                    {inner}
                  </span>
                );
              })}

              {rest.length > 0 && (
                <span
                  title={rest.map((r) => r.name).join(", ")}
                  className="group inline-flex items-center gap-2 rounded-full border border-border py-1 pr-3 pl-1 text-[0.875rem] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="flex -space-x-1.5">
                    {rest.slice(0, 3).map((r) => (
                      <Tile key={r.name} item={r} className="ring-2 ring-background" />
                    ))}
                  </span>
                  +{rest.length}
                </span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
