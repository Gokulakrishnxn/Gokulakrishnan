import { FileText } from "lucide-react";
import { siIeee, siResearchgate } from "simple-icons";
import { AchievementList, Marker } from "@/components/achievement-list";
import { publications } from "@/content/achievements";

export function IeeeMark({ className }: { className?: string }) {
  return (
    // simple-icons' IEEE mark is a wordmark; crop to its 24×7 box so it reads at text size
    <svg viewBox="0 8.5 24 7" fill="currentColor" aria-label="IEEE" role="img" className={className}>
      <path d={siIeee.path} />
    </svg>
  );
}

const ieee = (
  <IeeeMark className="inline h-[9px] w-auto align-[0px] text-[#00629B] dark:text-[#5aa9dc]" />
);

export function PublicationsList() {
  return (
    <AchievementList
      items={publications.map((paper) => ({
        key: paper.title,
        icon: <FileText className="text-[#00629B] dark:text-[#5aa9dc]" strokeWidth={2} />,
        title: paper.title,
        href: paper.href,
        date: paper.date,
        meta: (
          <>
            {paper.authors} · {ieee} {paper.venue.replace(/^IEEE\s*/, "")}
            {paper.place && ` · ${paper.place}`}
            {paper.award && (
              <>
                {" · "}
                <Marker>{paper.award}</Marker>
              </>
            )}
          </>
        ),
        tags: paper.topics,
        extra: paper.href ? (
          <a
            href={paper.href}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <svg viewBox="0 0 24 24" fill="#00CCBB" aria-hidden className="size-3.5">
              <path d={siResearchgate.path} />
            </svg>
            Read on ResearchGate
          </a>
        ) : undefined,
      }))}
    />
  );
}
