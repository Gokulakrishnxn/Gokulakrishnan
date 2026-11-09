import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { alternates } from "@/lib/seo";
import { sources, type Source } from "@/content/knowledge";
import { cn } from "@/lib/utils";

const description = "The links I learn from, and what each one taught me.";

export const metadata: Metadata = {
  title: "Knowledge base",
  description,
  alternates: alternates("/knowledge"),
};

function hostname(href: string) {
  return new URL(href).hostname.replace(/^www\./, "");
}

// the site's own icon, served from public/knowledge; a dark variant swaps in when one exists
function SourceIcon({ source }: { source: Source }) {
  const className = cn("size-4 shrink-0 rounded-[4px]", source.invertInDark && "dark:invert");
  if (!source.iconDark) {
    return <Image src={source.icon} alt="" width={16} height={16} className={className} />;
  }
  return (
    <>
      <Image src={source.icon} alt="" width={16} height={16} className={cn(className, "dark:hidden")} />
      <Image src={source.iconDark} alt="" width={16} height={16} className={cn(className, "hidden dark:block")} />
    </>
  );
}

// the blog's layout: a mono label column on the left, grouped by topic
export default function KnowledgePage() {
  const topics = new Map<string, Source[]>();
  for (const source of sources) {
    topics.set(source.topic, [...(topics.get(source.topic) ?? []), source]);
  }

  return (
    <div className="t-reveal">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-[0.9375rem] font-medium">Knowledge base</h1>
        <span className="font-mono text-[0.8125rem] text-muted-foreground tabular-nums">
          {sources.length} {sources.length === 1 ? "source" : "sources"}
        </span>
      </div>
      <p className="mt-1 text-muted-foreground">{description}</p>

      <ul className="mt-10 border-t border-border">
        {[...topics].map(([topic, group]) => (
          <li key={topic} className="flex gap-5 border-b border-border py-2 sm:gap-8">
            <h2 className="w-24 shrink-0 py-3 font-mono text-[0.8125rem] leading-6 text-muted-foreground">
              {topic}
              <span aria-hidden className="block text-xs leading-5 text-muted-foreground/60 tabular-nums">
                {group.length}
              </span>
            </h2>
            <ul className="min-w-0 flex-1">
              {group.map((source) => {
                const host = hostname(source.href);
                return (
                  <li key={source.href}>
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group block py-3"
                    >
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="inline-flex items-center gap-1 leading-6">
                          <SourceIcon source={source} />
                          <span className="ml-1.5 border-b border-transparent transition-colors duration-150 group-hover:border-current">
                            {source.title}
                          </span>
                          <ArrowUpRight
                            className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-px group-hover:-translate-y-px group-hover:text-foreground"
                            aria-hidden
                          />
                        </span>
                        {host !== source.title.toLowerCase() && (
                          <span className="hidden shrink-0 font-mono text-xs text-muted-foreground sm:inline">
                            {host}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[0.875rem] leading-6 text-muted-foreground">
                        {source.description}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
