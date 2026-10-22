import { FileText, Trophy } from "lucide-react";
import { siIeee } from "simple-icons";
import { publications } from "@/content/achievements";

export function IeeeMark({ className }: { className?: string }) {
  return (
    // simple-icons' IEEE mark is a wordmark; crop to its 24×7 box so it reads at text size
    <svg viewBox="0 8.5 24 7" fill="currentColor" aria-label="IEEE" role="img" className={className}>
      <path d={siIeee.path} />
    </svg>
  );
}

export function PublicationsList() {
  return (
    <ol className="space-y-1">
      {publications.map((paper) => (
        <li
          key={paper.title}
          className="group -mx-2 grid grid-cols-[2rem_1fr] gap-x-3.5 rounded-xl px-2 py-3 transition-colors duration-150 hover:bg-muted/60"
        >
          <span className="mt-0.5 flex size-8 items-center justify-center rounded-full border border-border bg-background text-[#00629B] transition-transform duration-300 ease-[var(--ease-snappy)] group-hover:-rotate-6 group-hover:scale-110 dark:text-[#5aa9dc]">
            <FileText className="size-4" strokeWidth={1.9} aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-4">
              <p className="text-sm leading-snug font-medium text-balance">{paper.title}</p>
              <span className="shrink-0 pt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                {paper.date}
              </span>
            </div>
            <p className="mt-1 text-[0.8125rem] text-muted-foreground">
              {paper.authors} ·{" "}
              <IeeeMark className="inline h-[9px] w-auto align-[0px] text-[#00629B] dark:text-[#5aa9dc]" />{" "}
              {paper.venue.replace(/^IEEE\s*/, "")}
              {paper.place && ` · ${paper.place}`}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {paper.award && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-500/20 ring-inset dark:text-amber-300">
                  <Trophy className="size-3" aria-hidden />
                  {paper.award}
                </span>
              )}
              <span className="font-mono text-[0.6875rem] text-faint">
                {paper.topics.join(" · ")}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
