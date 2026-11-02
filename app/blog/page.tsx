import type { Metadata } from "next";
import { alternates, blogGraph, JsonLd } from "@/lib/seo";
import Link from "next/link";
import { Rss } from "lucide-react";
import { posts } from "@/content/posts";
import { formatShortDate } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on building products, AI and design.",
  alternates: alternates("/blog"),
};

// a plain list, newest first, the way bearblog.dev does it
export default function BlogPage() {
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="t-reveal">
      <JsonLd data={blogGraph(ordered)} />
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-[0.9375rem] font-medium">Blog</h1>
        <a href="/rss.xml" className="inline-flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground">
          <Rss className="size-3.5" aria-hidden />
          RSS
        </a>
      </div>
      <p className="mt-1 text-muted-foreground">Notes on building products, AI and design.</p>

      <ul className="mt-10 space-y-3">
        {ordered.map((post) => (
          <li key={post.slug} className="flex gap-5 sm:gap-8">
            <time
              dateTime={post.date}
              className="w-24 shrink-0 font-mono text-[0.8125rem] leading-6 text-muted-foreground tabular-nums"
            >
              {formatShortDate(post.date)}
            </time>
            <Link href={`/blog/${post.slug}`} className="link leading-6">
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
