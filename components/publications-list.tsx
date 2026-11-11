import { FileText } from "lucide-react";
import { siIeee } from "simple-icons";
import { Marker } from "@/components/achievement-list";
import { TimelineList } from "@/components/timeline-list";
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

// Each paper: when and where it was presented, its details (open and close), its topics,
// and a paperclip to read it
export function PublicationsList() {
  return (
    <TimelineList
      items={publications.map((paper) => ({
        key: paper.title,
        icon: <FileText className="size-3.5 text-[#00629B] dark:text-[#5aa9dc]" strokeWidth={2} />,
        title: paper.title,
        meta: [
          paper.date,
          <span key="venue">
            {ieee} {paper.venue.replace(/^IEEE\s*/, "")}
          </span>,
          ...(paper.place ? [paper.place] : []),
        ],
        details: [
          `Authors: ${paper.authors}`,
          ...(paper.award ? [<Marker key="award">{paper.award}</Marker>] : []),
        ],
        tags: paper.topics,
        link: paper.href ? { href: paper.href, label: "Read on ResearchGate", kind: "paper" } : undefined,
      }))}
    />
  );
}
