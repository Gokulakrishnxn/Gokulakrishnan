import { stack } from "@/content/stack";

export function StackList() {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {stack.map((tech) => (
        <li
          key={tech.name}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[0.8125rem] transition-transform duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5"
        >
          <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: tech.color }} />
          {tech.name}
        </li>
      ))}
    </ul>
  );
}
