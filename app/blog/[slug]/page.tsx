import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostReactions } from "@/components/post-reactions";
import { PostToc } from "@/components/post-toc";
import { getPost, posts } from "@/content/posts";
import { getHeadings } from "@/lib/headings";
import { formatLongDate } from "@/lib/site";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    openGraph: { title: post.title, description: post.summary, type: "article" },
  };
}

export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { default: Content } = await import(`@/content/blog/${slug}.mdx`);
  const headings = getHeadings(slug);
  const index = posts.findIndex((p) => p.slug === slug);
  const next = posts[index + 1] ?? posts[0];

  return (
    <div className="relative">
      <aside className="absolute top-0 right-[calc(100%+3.5rem)] hidden h-full w-52 xl:block">
        <div className="sticky top-24">
          <PostToc items={headings} />
        </div>
      </aside>

      <article>
        <header className="t-reveal">
          <Link
            href="/blog"
            className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            ← Blog
          </Link>
          <h1 className="mt-6 text-[0.9375rem]">{post.title}</h1>
          <time dateTime={post.date} className="mt-1 block text-muted-foreground">
            {formatLongDate(post.date)}
          </time>
        </header>

        <div className="prose-post t-reveal mt-10" style={{ "--d": "60ms" } as React.CSSProperties}>
          <Content />
        </div>
      </article>

      <div className="mt-14 border-t border-border pt-6">
        <PostReactions slug={slug} />
      </div>

      {next.slug !== slug && (
        <Link
          href={`/blog/${next.slug}`}
          className="group mt-10 flex items-baseline justify-between gap-4 text-sm"
        >
          <span className="text-muted-foreground">Next</span>
          <span className="transition-opacity duration-150 group-hover:opacity-60">
            {next.title} →
          </span>
        </Link>
      )}
    </div>
  );
}
