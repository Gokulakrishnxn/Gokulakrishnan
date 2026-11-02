import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, QuarixLogo } from "@/components/icons";
import { experience } from "@/content/experience";

// A plain list: the place and role on the left, the years on the right, what it was below
export function ExperienceList() {
  return (
    <ol className="space-y-7">
      {experience.map((item) => {
        const current = item.end === "Present";
        return (
          <li key={item.org}>
            <div className="flex items-start justify-between gap-4">
              <p className="flex min-w-0 items-start gap-2 leading-6">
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
              <span className="shrink-0 font-mono text-[0.8125rem] leading-6 text-muted-foreground tabular-nums">
                {item.start} – {current ? "Now" : item.end}
              </span>
            </div>

            <div className="pl-6">
              <p className="text-muted-foreground">{item.role}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[0.8125rem] leading-relaxed text-muted-foreground marker:text-faint">
                {item.lines.map((line) => (
                  <li key={line} className="pl-1">
                    {line}
                  </li>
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
