import { stack } from "@/content/stack";

export function StackList() {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {stack.map((tech) => (
        <li
          key={tech.name}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface py-1 pr-2.5 pl-2 text-[0.8125rem] transition-transform duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-3.5 shrink-0"
            fill={tech.color ?? "currentColor"}
          >
            <path d={tech.icon.path} />
          </svg>
          {tech.name}
        </li>
      ))}
    </ul>
  );
}
