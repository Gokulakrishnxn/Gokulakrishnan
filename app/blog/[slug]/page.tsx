import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { PostReactions } from "@/components/post-reactions";
import { PostToc } from "@/components/post-toc";
import { getPost, posts } from "@/content/posts";
import { getHeadings, getReadingMinutes } from "@/lib/headings";
import { alternates, JsonLd, postGraph } from "@/lib/seo";
import { formatLongDate, site } from "@/lib/site";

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
    alternates: alternates(`/blog/${post.slug}`),
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      authors: [site.url],
      section: post.category,
    },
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
  const minutes = getReadingMinutes(slug);
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const index = ordered.findIndex((p) => p.slug === slug);
  const newer = ordered[index - 1];
  const older = ordered[index + 1];

  return (
    <div className="relative">
      <JsonLd data={postGraph(post)} />
      <PostToc items={headings} />

      <article>
        <header className="t-reveal">
          <Link
            href="/blog"
            className="-my-1.5 inline-flex min-h-8 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Blog
          </Link>
          <h1 className="mt-8 text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.02em] text-balance">
            {post.title}
          </h1>
          <p className="mt-2 text-[0.8125rem] text-muted-foreground">
            <time dateTime={post.date}>{formatLongDate(post.date)}</time>
            <span className="text-faint" aria-hidden> · </span>
            {minutes} min read
          </p>
        </header>

        <div className="prose-post t-reveal mt-10" style={{ "--d": "60ms" } as React.CSSProperties}>
          <Content />
        </div>
      </article>

      <footer className="mt-14 border-t border-border pt-6">
        <PostReactions slug={slug} />

        {(newer || older) && (
          <nav aria-label="More posts" className="mt-8 flex justify-between gap-6 text-sm">
            {older ? (
              <Link href={`/blog/${older.slug}`} className="link">
                ← {older.title}
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link href={`/blog/${newer.slug}`} className="link text-right">
                {newer.title} →
              </Link>
            )}
          </nav>
        )}
      </footer>
    </div>
  );
}
