import { AudioLines, Bot, Code, Cpu, Globe, Smartphone, type LucideIcon } from "lucide-react";
import { brandIcons } from "@/content/stack";
import { cn } from "@/lib/utils";

// tools with no brand mark, and the things Quarix builds, get a plain line icon
const LINE_ICONS: Record<string, LucideIcon> = {
  "llama.cpp": Cpu,
  "whisper.cpp": AudioLines,
  Websites: Globe,
  "AI agents": Bot,
  "Mobile apps": Smartphone,
  "Custom software": Code,
};

export function TechIcon({ name, className }: { name: string; className?: string }) {
  const brand = brandIcons[name];
  if (brand) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className={cn("size-3.5 shrink-0", className)}
        {...(brand.outline
          ? { fill: "none", stroke: brand.color ?? "currentColor", strokeWidth: 2, strokeLinecap: "round" as const }
          : { fill: brand.color ?? "currentColor" })}
      >
        <path d={brand.path} />
      </svg>
    );
  }
  const Line = LINE_ICONS[name];
  if (Line) return <Line aria-hidden strokeWidth={2} className={cn("size-3.5 shrink-0 text-foreground", className)} />;
  return <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full bg-current", className)} />;
}
