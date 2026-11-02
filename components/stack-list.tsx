import { TechIcon } from "@/components/tech-icon";
import { stack } from "@/content/stack";

export function StackList() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
      {stack.map((name) => (
        <li
          key={name}
          className="inline-flex items-center gap-1.5 text-[0.8125rem] transition-transform duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5"
        >
          <TechIcon name={name} />
          {name}
        </li>
      ))}
    </ul>
  );
}
