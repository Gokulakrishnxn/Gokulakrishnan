import { Code2, Medal, Presentation, Trophy } from "lucide-react";
import { honors, type Honor } from "@/content/achievements";
import { IeeeMark } from "@/components/publications-list";

const ICONS: Record<Honor["kind"], { icon: typeof Trophy; tint: string }> = {
  award: { icon: Trophy, tint: "text-amber-600 dark:text-amber-300" },
  place: { icon: Medal, tint: "text-orange-600 dark:text-orange-300" },
  lead: { icon: Code2, tint: "text-emerald-600 dark:text-emerald-300" },
  events: { icon: Presentation, tint: "text-sky-600 dark:text-sky-300" },
};

export function HonorsGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {honors.map((honor) => {
        const { icon: Icon, tint } = ICONS[honor.kind];
        return (
          <li
            key={honor.title}
            className="group relative overflow-hidden rounded-2xl border border-border p-4 transition-[transform,border-color] duration-300 ease-[var(--ease-snappy)] hover:-translate-y-0.5 hover:border-foreground/15"
          >
            {/* soft glow in the icon's colour on hover */}
            <span
              aria-hidden
              className={`pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-current opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-[0.08] ${tint}`}
            />
            <div className="flex items-center justify-between">
              <span
                className={`flex size-8 items-center justify-center rounded-full border border-border bg-background transition-transform duration-300 ease-[var(--ease-snappy)] group-hover:-rotate-8 group-hover:scale-110 ${tint}`}
              >
                <Icon className="size-4" strokeWidth={1.9} aria-hidden />
              </span>
              {honor.year && (
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{honor.year}</span>
              )}
            </div>
            <p className="mt-4 text-[1.0625rem] font-semibold tracking-[-0.02em]">{honor.stat}</p>
            <p className="mt-0.5 text-[0.8125rem]">
              {honor.title}
              <span className="text-muted-foreground">
                {" · "}
                {honor.kind === "award" && (
                  <IeeeMark className="mr-1 inline h-[8px] w-auto align-[0px] text-[#00629B] dark:text-[#5aa9dc]" />
                )}
                {honor.kind === "award" ? honor.org.replace(/^IEEE\s*/, "") : honor.org}
              </span>
            </p>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">{honor.detail}</p>
          </li>
        );
      })}
    </ul>
  );
}
