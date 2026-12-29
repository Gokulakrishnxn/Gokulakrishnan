import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FoldName } from "@/components/fold-name";
import { Footer } from "@/components/footer";
import { SectionPill } from "@/components/section-pill";
import { projects } from "@/content/projects";
import { longDate } from "@/lib/site";

type Props = { params: Promise<{ project: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ project: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await params;
  const p = projects.find((x) => x.slug === project);
  if (!p) return {};
  const description = `${p.name}, ${p.line}.`;
  return { title: p.name, description, openGraph: { title: p.name, description } };
}

export default async function ProjectPage({ params }: Props) {
  const { project } = await params;
  const i = projects.findIndex((x) => x.slug === project);
  if (i < 0) notFound();
  const { name, date, intro, Demo, body } = projects[i];
  const next = projects[(i + 1) % projects.length];
  return (
    <main className="page" id="top">
      <FoldName />
      <article>
        <header className="head"><h1>{name}</h1><time dateTime={date}>{longDate(date)}</time></header>
        <div className="prose">{intro}</div>
        <Demo />
        <div className="prose after">{body}</div>
      </article>
      <nav className="next" aria-label="Next project"><span className="desc">Next</span><Link className="link" href={`/${next.slug}`}>{next.name}</Link></nav>
      <Footer />
      <SectionPill title={name} />
    </main>
  );
}
