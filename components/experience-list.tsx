import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, QuarixLogo } from "@/components/icons";
import { experience } from "@/content/experience";

// A plain list like the blog: years on the left (above on phones), then the role and what it was
export function ExperienceList() {
  return (
    <ol className="space-y-7">
      {experience.map((item) => {
        const current = item.end === "Present";
        return (
          <li key={item.org} className="flex flex-col gap-1 sm:flex-row sm:gap-8">
            <span className="shrink-0 font-mono sm:w-24 text-[0.8125rem] leading-6 text-muted-foreground tabular-nums">
              {item.start} – {current ? "Now" : item.end}
            </span>

            <div className="min-w-0">
              <p className="flex items-start gap-2 leading-6">
                <span aria-hidden className="flex h-6 w-4 shrink-0 items-center justify-center text-foreground">
                  <Mark name={item.mark} />
                </span>
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noreferrer" className="link">
                    {item.org}
                  </a>
                ) : (
                  <span>{item.org}</span>
                )}
              </p>
              <p className="text-muted-foreground">{item.role}</p>
              <ul className="mt-2 space-y-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
                {item.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Mark({ name }: { name: "bnry" | "quarix" | "hits" }) {
  if (name === "bnry") return <BnryLogo className="size-3.5" />;
  if (name === "quarix") return <QuarixLogo className="size-3.5" />;
  return <HindustanLogo className="size-4" />;
}
