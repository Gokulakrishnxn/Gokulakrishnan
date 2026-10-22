import { experience } from "@/content/experience";

export function ExperienceList() {
  return (
    <ol className="space-y-6">
      {experience.map((item) => (
        <li key={`${item.role}-${item.org}`}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <p className="min-w-0">
              <span>{item.role}</span>
              <span className="text-muted-foreground">
                {" · "}
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noreferrer" className="link text-muted-foreground">
                    {item.org}
                  </a>
                ) : (
                  item.org
                )}
              </span>
            </p>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.when}</span>
          </div>
          <ul className="mt-1.5 space-y-1 text-sm text-muted-foreground">
            {item.lines.map((line) => (
              <li key={line} className="relative pl-4 before:absolute before:left-0 before:text-faint before:content-['–']">
                {line}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
