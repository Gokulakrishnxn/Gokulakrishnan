import Image from "next/image";
import { Trophy } from "lucide-react";
import { OpenAILogo } from "@/components/icons";
import { AchievementList, Marker } from "@/components/achievement-list";
import { IeeeMark } from "@/components/publications-list";
import { honors, type Honor } from "@/content/achievements";

const ICONS: Record<Honor["kind"], React.ReactNode> = {
  award: <Trophy className="text-amber-600 dark:text-amber-300" strokeWidth={2} />,
  place: <OpenAILogo className="text-foreground" />,
  lead: <BlueScreenLogo />,
  events: <BlueScreenLogo />,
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

function BlueScreenLogo() {
  // transparent badge; slightly larger than the line icons since it carries lettering
  return (
    <Image
      src="/logos/bluescreen.png"
      alt=""
      width={40}
      height={40}
      className="scale-[1.35] object-contain"
    />
  );
}
