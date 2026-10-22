import Image from "next/image";
import Link from "next/link";
import { ExperienceList } from "@/components/experience-list";
import { GitHubContributions } from "@/components/github-contributions";
import { PreviewLink } from "@/components/preview-link";
import { Section } from "@/components/section";
import { StackList } from "@/components/stack-list";
import { YearList } from "@/components/year-list";
import { posts } from "@/content/posts";
import { projects } from "@/content/projects";
import { formatLongDate, site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Section>
        <div className="flex items-center gap-3.5">
          <Image
            src="/gokul.jpg"
            alt=""
            width={52}
            height={52}
            className="size-[52px] rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10"
            priority
          />
          <div className="leading-tight">
            <h1 className="text-[0.9375rem]">{site.name}</h1>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">
              Updated {formatLongDate(site.updated)}
            </p>
          </div>
        </div>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p>I was born in Cuddalore and now live in Chennai.</p>
        <p>
          I currently work at Bnry Labs as an AI Engineer, building{" "}
          <PreviewLink
            href="/blog/aria"
            title="ARIA"
            note="A research assistant that answers with sources."
          >
            ARIA
          </PreviewLink>{" "}
          for The Binary Holdings.
        </p>
        <p>
          I also run{" "}
          <PreviewLink
            href={site.links.quarix}
            title="Quarix"
            note="Websites, AI agents and apps for businesses."
          >
            Quarix
          </PreviewLink>
          , a small studio that builds websites, AI agents and mobile apps. On the side
          I&apos;m building{" "}
          <PreviewLink
            href={site.links.finlio}
            title="Finlio"
            note="One view of your money, and a brief before the market opens."
          >
            Finlio
          </PreviewLink>
          , a personal finance teammate, and{" "}
          <PreviewLink
            href="https://github.com/Gokulakrishnxn/Kivo"
            title="Kivo"
            note="On-device dictation for macOS."
          >
            Kivo
          </PreviewLink>
          , an on-device dictation tool.
        </p>
        <p>
          I studied Computer Science at Hindustan Institute of Technology and Science,
          specialising in AI and Data Science. I&apos;m an engineer at heart and I like
          shipping polished products.
        </p>
        <p>
          You can find me on{" "}
          <PreviewLink href={site.links.x} title={`@${site.handle}`} note="Building in public.">
            X
          </PreviewLink>{" "}
          and{" "}
          <PreviewLink href={site.links.github} title={site.handle} note="Code and side projects.">
            GitHub
          </PreviewLink>
          , or reach me via{" "}
          <PreviewLink href={`mailto:${site.email}`} title={site.email}>
            email
          </PreviewLink>
          .
        </p>
      </Section>

      <Section title="GitHub" delay={100}>
        <GitHubContributions />
      </Section>

      <Section title="Tech stack that I love" delay={150}>
        <StackList />
        <div className="mt-6 space-y-4">
          <p>
            I don&apos;t care too much about the stack. I like understanding how things
            work and shipping them.
          </p>
          <p>
            I&apos;m occasionally available for freelance work. If you have something
            interesting in mind, I&apos;d love to{" "}
            <Link href="/contact" className="link">
              hear about it
            </Link>
            .
          </p>
        </div>
      </Section>

      <Section title="Experience" delay={200}>
        <ExperienceList />
      </Section>

      <Section title="Works" delay={250}>
        <YearList
          items={projects.map((project) => ({
            key: project.slug,
            title: project.name,
            meta: project.tagline,
            href: `/works#${project.slug}`,
            date: `${project.year}-01-01`,
            right: project.tags[0],
          }))}
        />
      </Section>

      <Section title="Writing" delay={300}>
        <YearList
          items={posts.map((post) => ({
            key: post.slug,
            title: post.title,
            href: `/blog/${post.slug}`,
            date: post.date,
          }))}
        />
      </Section>
    </>
  );
}
