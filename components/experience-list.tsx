import Image from "next/image";
import { experience } from "@/content/experience";

export function ExperienceList() {
  return (
    <ol className="space-y-7">
      {experience.map((item) => (
        <li key={item.org} className="flex gap-3.5">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-border bg-white">
            <Image src={item.logo} alt="" width={36} height={36} className="size-full object-contain" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-4">
              <p className="min-w-0 text-sm">
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noreferrer" className="link">
                    {item.org}
                  </a>
                ) : (
                  item.org
                )}
              </p>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.when}</span>
            </div>
            <p className="text-sm text-muted-foreground">{item.role}</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {item.lines.map((line) => (
                <li
                  key={line}
                  className="relative pl-4 before:absolute before:left-0 before:text-faint before:content-['–']"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
