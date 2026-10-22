import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/copy-link";
import { PostReactions } from "@/components/post-reactions";
import { ReadingProgress } from "@/components/reading-progress";
import { PageViews } from "@/components/page-views";
import { PostToc } from "@/components/post-toc";
import { getPost, posts } from "@/content/posts";
import { getHeadings, getReadingMinutes } from "@/lib/headings";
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
  const minutes = getReadingMinutes(slug);
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const index = ordered.findIndex((p) => p.slug === slug);
  const newer = ordered[index - 1];
  const older = ordered[index + 1];

  return (
    <div className="relative">
      <ReadingProgress />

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
          <h1 className="mt-8 text-[1.5rem] leading-[1.2] font-semibold tracking-[-0.025em] text-balance">
            {post.title}
          </h1>
          <p className="mt-3 font-serif text-base text-muted-foreground">{post.summary}</p>
          <div className="mt-6 flex items-center justify-between gap-4 border-y border-border py-3">
            <div className="flex min-w-0 items-center gap-2.5 text-[0.8125rem]">
              <Image
                src="/gokul.jpg"
                alt=""
                width={24}
                height={24}
                className="size-6 rounded-full object-cover"
              />
              <span>{site.name}</span>
              <span className="text-faint" aria-hidden>·</span>
              <time dateTime={post.date} className="text-muted-foreground">
                {formatLongDate(post.date)}
              </time>
              <span className="hidden text-faint sm:inline" aria-hidden>·</span>
              <span className="hidden text-muted-foreground sm:inline">{minutes} min read</span>
              <PageViews className="hidden before:mr-0.5 before:text-faint before:content-['·'] sm:inline-flex" />
            </div>
            <CopyLink />
          </div>
        </header>

        <div className="prose-post t-reveal mt-10" style={{ "--d": "60ms" } as React.CSSProperties}>
          <Content />
        </div>
      </article>

      <section className="mt-16 rounded-2xl border border-border bg-surface p-5">
        <p className="text-sm">Thanks for reading.</p>
        <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
          If this one landed, leave a reaction. One per person, and you can change it anytime.
        </p>
        <div className="mt-4">
          <PostReactions slug={slug} />
        </div>
      </section>

      {(newer || older) && (
        <nav aria-label="More posts" className="mt-10 grid gap-3 sm:grid-cols-2">
          {older ? (
            <PostLink post={older} label="Previous" />
          ) : (
            <span className="hidden sm:block" />
          )}
          {newer && <PostLink post={newer} label="Next" align="right" />}
        </nav>
      )}
    </div>
  );
}

function PostLink({
  post,
  label,
  align = "left",
}: {
  post: { slug: string; title: string };
  label: string;
  align?: "left" | "right";
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group rounded-xl border border-border p-4 transition-colors duration-150 hover:bg-surface ${align === "right" ? "text-right" : ""}`}
    >
      <span className="text-xs text-muted-foreground">
        {align === "left" ? "← " : ""}
        {label}
        {align === "right" ? " →" : ""}
      </span>
      <span className="mt-1 block text-sm transition-opacity duration-150 group-hover:opacity-60">
        {post.title}
      </span>
    </Link>
  );
}
