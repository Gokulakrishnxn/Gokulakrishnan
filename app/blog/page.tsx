import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/section";
import { posts } from "@/content/posts";
import { getReadingMinutes } from "@/lib/headings";
import { formatLongDate } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on building products, AI and design.",
};

export default function BlogPage() {
  const [latest, ...rest] = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <Section>
        <h1>Blog</h1>
        <p className="mt-1 text-muted-foreground">
          Notes on building products, AI and design.
        </p>
      </Section>

      <Section delay={60} className="mt-10">
        <Link
          href={`/blog/${latest.slug}`}
          className="group block rounded-2xl border border-border bg-surface p-5 transition-[transform,box-shadow] duration-200 ease-[var(--ease-snappy)] hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.16)]"
        >
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full bg-foreground px-2 py-0.5 text-background">Latest</span>
            <time dateTime={latest.date}>{formatLongDate(latest.date)}</time>
            <span aria-hidden>·</span>
            <span>{getReadingMinutes(latest.slug)} min read</span>
          </div>
          <h2 className="mt-4 text-lg leading-snug tracking-[-0.01em]">{latest.title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{latest.summary}</p>
          <span className="mt-5 inline-flex items-center gap-1 text-sm">
            Read post
            <ArrowRight className="size-3.5 transition-transform duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5" />
          </span>
        </Link>
      </Section>

      <Section title="All writing" delay={120}>
        <ul>
          {rest.map((post) => (
            <li key={post.slug} className="border-b border-border last:border-b-0">
              <Link href={`/blog/${post.slug}`} className="group flex gap-4 py-4">
                <time
                  dateTime={post.date}
                  className="w-[4.5rem] shrink-0 pt-px font-mono text-xs text-muted-foreground tabular-nums sm:w-24"
                >
                  {formatLongDate(post.date).replace(/, \d{4}$/, "")}
                </time>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm transition-opacity duration-150 group-hover:opacity-60">
                    {post.title}
                  </h3>
                  <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{post.summary}</p>
                  <p className="mt-1.5 text-xs text-faint">
                    {getReadingMinutes(post.slug)} min read
                  </p>
                </div>
                <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-faint transition-[transform,color] duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5 group-hover:text-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
