"use client";

import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, QuarixLogo } from "@/components/icons";
import { TimelineList } from "@/components/timeline-list";
import { experience } from "@/content/experience";

// Each place: its logo, the years and role, what I did there (opens and closes), and tags.
export function ExperienceList() {
  return (
    <TimelineList
      items={experience.map((item) => ({
        key: item.org,
        icon: <Mark name={item.mark} />,
        title: item.org,
        meta: [`${item.start} – ${item.end === "Present" ? "Now" : item.end}`, item.role],
        details: item.lines,
        tags: item.tags,
        link: item.href
          ? { href: item.href, label: new URL(item.href).hostname.replace(/^www\./, ""), kind: "site" }
          : undefined,
      }))}
    />
  );
}

function Mark({ name }: { name: "bnry" | "quarix" | "hits" }) {
  if (name === "bnry") return <BnryLogo className="size-3.5" />;
  if (name === "quarix") return <QuarixLogo className="size-3.5" />;
  return <HindustanLogo className="size-4" />;
}
