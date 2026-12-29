import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FoldName } from "@/components/fold-name";
import { Footer } from "@/components/footer";
import { SectionPill } from "@/components/section-pill";
import { posts } from "@/lib/content";
import { longDate } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posts().map((p) => ({ slug: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts().find((p) => p.id === slug);
  return post ? { title: post.title, description: post.line, openGraph: { title: post.title, description: post.line, type: "article", publishedTime: post.date } } : {};
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const all = posts();
  const i = all.findIndex((p) => p.id === slug);
  if (i < 0) notFound();
  const post = all[i];
  const next = all[(i + 1) % all.length];
  return (
    <main className="page" id="top">
      <FoldName />
      <article>
        <header className="head"><h1>{post.title}</h1><time dateTime={post.date}>{longDate(post.date)}</time></header>
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      <nav className="next" aria-label="Next article"><span className="desc">Next</span><Link className="link" href={`/writing/${next.id}`}>{next.title}</Link></nav>
      <Footer />
      <SectionPill title={post.title} />
    </main>
  );
}
