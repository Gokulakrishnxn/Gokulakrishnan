import { BadgeCheck } from "lucide-react";
import { AchievementList } from "@/components/achievement-list";
import { certifications } from "@/content/achievements";

export function CertificationsList() {
  return (
    <AchievementList
      items={certifications.map((cert) => ({
        key: `${cert.title}-${cert.issuer}`,
        icon: <BadgeCheck className="text-[#1D9BF0]" strokeWidth={2} />,
        title: cert.title,
        href: cert.href,
        date: cert.date,
        meta: cert.issuer,
        tags: cert.skills,
      }))}
    />
  );
}
