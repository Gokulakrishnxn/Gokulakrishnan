import { stack } from "@/content/stack";

export function StackList() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
      {stack.map((tech) => (
        <li
          key={tech.name}
          className="inline-flex items-center gap-1.5 text-[0.8125rem] transition-transform duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-3.5 shrink-0"
            {...(tech.outline
              ? { fill: "none", stroke: tech.color ?? "currentColor", strokeWidth: 2, strokeLinecap: "round" as const }
              : { fill: tech.color ?? "currentColor" })}
          >
            <path d={tech.path} />
          </svg>
          {tech.name}
        </li>
      ))}
    </ul>
  );
}
