import { Code2, Medal, Presentation, Trophy } from "lucide-react";
import { AchievementList, Marker } from "@/components/achievement-list";
import { IeeeMark } from "@/components/publications-list";
import { honors, type Honor } from "@/content/achievements";

const ICONS: Record<Honor["kind"], React.ReactNode> = {
  award: <Trophy className="text-amber-600 dark:text-amber-300" strokeWidth={2} />,
  place: <Medal className="text-orange-600 dark:text-orange-300" strokeWidth={2} />,
  lead: <Code2 className="text-emerald-600 dark:text-emerald-300" strokeWidth={2} />,
  events: <Presentation className="text-sky-600 dark:text-sky-300" strokeWidth={2} />,
};

export function HonorsList() {
  return (
    <AchievementList
      items={honors.map((honor) => ({
        key: honor.title,
        icon: ICONS[honor.kind],
        title: honor.kind === "award" ? <Marker>{honor.title}</Marker> : honor.title,
        date: honor.year,
        meta:
          honor.kind === "award" ? (
            <>
              <IeeeMark className="mr-1 inline h-[9px] w-auto align-[0px] text-[#00629B] dark:text-[#5aa9dc]" />
              {honor.org.replace(/^IEEE\s*/, "")}
            </>
          ) : (
            honor.org
          ),
        detail: honor.detail,
      }))}
    />
  );
}
