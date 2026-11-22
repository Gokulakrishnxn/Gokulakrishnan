import Link from "next/link";
import { BrandTile } from "@/components/brand-tile";
import { BuildingGroups, type BuildingGroup } from "@/components/building-groups";
import { ContributionGraph } from "@/components/contribution-graph";
import { HindustanLogo } from "@/components/hindustan-logo";
import {
  BnryLogo,
  FinlioLogo,
  GitHubIcon,
  GKLogo,
  GmailLogo,
  KivoLogo,
  LinkedInLogo,
  QuarixLogo,
  VerifiedBadge,
  XIcon,
} from "@/components/icons";
import { PreviewLink } from "@/components/preview-link";
import { Reveal } from "@/components/reveal";
import { TechIcon } from "@/components/tech-icon";
import { YearList } from "@/components/year-list";
import { ResumePill } from "@/components/resume-pill";
import { PhotoCarousel } from "@/components/photo-carousel";
import { publications } from "@/content/achievements";
import { experience } from "@/content/experience";
import { posts } from "@/content/posts";
import { projects } from "@/content/projects";
import { stack } from "@/content/stack";
import { homeGraph, JsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

const orgLogo = {
  bnry: <BnryLogo />,
  quarix: <QuarixLogo />,
  hits: <HindustanLogo />,
} as const;

const appIcon: Record<string, string> = {
  finlio: "/logos/apps/finlio.png",
  kivo: "/logos/apps/kivo.svg",
  clipy: "/clipy/icon.svg",
  quarix: "/logos/apps/quarix.svg",
};

// Products are shipped apps, Open source has a public repo, Studio is Quarix
const groupOf = (p: (typeof projects)[number]) =>
  p.slug === "quarix" ? "Studio" : p.links.some((l) => l.kind === "github") ? "Open source" : "Products";

// Studio (Quarix) is left out of Building; Quarix is still in the bio and Experience
const buildingGroups: BuildingGroup[] = ["Products", "Open source"]
  .map((label) => ({
    label,
    items: projects
      // PeterOS is hidden from the home page for now
      .filter((p) => p.slug !== "peteros" && groupOf(p) === label)
      .map((p) => ({
        name: p.name,
        icon: appIcon[p.slug],
        tagline: p.tagline,
        href: (p.links.find((l) => l.kind === "website") ?? p.links[0])?.href,
      })),
  }))
  .filter((g) => g.items.length > 0);

// year | logo + title + note | meta, with a nudge on hover
const row =
  "group grid grid-cols-[3.25rem_1fr_auto] items-baseline gap-2.5 border-t border-border py-2.5 first:border-t-0 transition-[padding] duration-300 ease-[var(--mk-ease)] hover:pl-1 sm:grid-cols-[5.25rem_1fr_auto] sm:gap-3";

function Headline() {
  const words = ["I", "build", "things", "that"];
  return (
    <p className="text-[0.875rem] font-medium text-foreground sm:text-[0.9375rem]">
      {words.map((w, i) => (
        <span key={i}>
          <span className="mk-word" style={{ "--i": i } as React.CSSProperties}>
            {w}
          </span>{" "}
        </span>
      ))}
      <span className="mk-word mk-shine" style={{ "--i": words.length } as React.CSSProperties}>
        think.
      </span>
    </p>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-muted-foreground">{children}</h2>;
}

export default function Home() {
  return (
    <>
      <JsonLd data={homeGraph()} />
      <div aria-hidden className="mk-glow" />

      {/* header */}
      <header className="t-reveal flex items-center gap-3.5">
        <span
          aria-hidden
          className="group grid h-[52px] shrink-0 place-items-center text-foreground transition-transform duration-500 ease-[var(--mk-ease)] hover:-rotate-6 hover:scale-105"
        >
          <GKLogo animated className="h-[24px] w-auto overflow-visible" />
        </span>
        <div className="leading-tight">
          <h1 className="flex items-center gap-1 text-[0.875rem] font-medium tracking-[-0.01em] sm:text-[0.9375rem]">
            {site.name}
            <span title="Verified" className="verified inline-flex">
              <VerifiedBadge className="size-[15px]" />
            </span>
          </h1>
          <p className="mt-1 text-muted-foreground">
            AI Engineer · Tamil Nadu, {site.location.country}
          </p>
        </div>
        <div className="ml-auto">
          <ResumePill />
        </div>
      </header>

      {/* bio */}
      <Reveal nav="About" className="mt-9 space-y-3.5">
        <Headline />
        <p>
          I&apos;m an AI Engineer at{" "}
          <PreviewLink
            href="https://thebinaryholdings.com"
            icon={<BnryLogo />}
            preview={{ kind: "profile", image: "/logos/binary.png", title: "Bnry Labs", subtitle: "The Binary Holdings", note: "Retrieval, grounding, LLMs." }}
          >
            Bnry Labs
          </PreviewLink>
          , where I own retrieval and grounding: how a question is understood, how context is
          gathered, and how answers stay tied to evidence.
        </p>
        <p>
          I also run{" "}
          <PreviewLink
            href={site.links.quarix}
            icon={<QuarixLogo />}
            preview={{ kind: "banner", image: "/works/quarix.png", title: "Quarix", note: "Design and AI engineering studio." }}
          >
            Quarix
          </PreviewLink>
          , a small studio that designs and builds websites, AI agents and mobile apps. Small team,
          high standards, 50+ clients.
        </p>
        <p>
          On the side I&apos;m building{" "}
          <PreviewLink
            href={site.links.finlio}
            icon={<FinlioLogo />}
            preview={{ kind: "banner", image: "/works/finlio.png", title: "Finlio", note: "Know why your money moved." }}
          >
            Finlio
          </PreviewLink>
          , which tells you why your money moved, and{" "}
          <PreviewLink
            href="https://www.trykivo.space/"
            icon={<KivoLogo />}
            preview={{ kind: "banner", image: "/works/kivo.svg", title: "Kivo", note: "On-device dictation for macOS." }}
          >
            Kivo
          </PreviewLink>
          , dictation that runs entirely on your Mac.
        </p>
        <p>
          I studied at{" "}
          <PreviewLink
            href="https://www.hindustanuniv.ac.in"
            icon={<HindustanLogo />}
            preview={{ kind: "profile", image: "/logos/hits.png", title: "Hindustan Institute of Technology and Science", subtitle: "Chennai, India", note: "B.Tech CSE, AI & Data Science" }}
          >
            HITS
          </PreviewLink>
          , specialising in AI and Data Science. My research on drone swarms won a Best Paper award.
        </p>
        <p>
          You can find me on{" "}
          <PreviewLink
            href={site.links.x}
            icon={<XIcon />}
            label="X"
            preview={{ kind: "profile", image: "/previews/x.jpg", title: site.name, subtitle: `@${site.handle} on X`, note: "Building in public." }}
          />
          ,{" "}
          <PreviewLink
            href={site.links.github}
            icon={<GitHubIcon />}
            preview={{ kind: "profile", image: "/previews/github.png", title: site.handle, subtitle: "github.com", note: "Code and side projects." }}
          >
            GitHub
          </PreviewLink>{" "}
          and{" "}
          <PreviewLink
            href={site.links.linkedin}
            icon={<LinkedInLogo />}
            preview={{ kind: "profile", image: "/gokul.jpg", title: site.name, subtitle: "linkedin.com/in/gokulakrishnxn", note: "Work history and updates." }}
          >
            LinkedIn
          </PreviewLink>
          , or reach me via{" "}
          <PreviewLink
            href="/contact"
            icon={<GmailLogo />}
            preview={{ kind: "profile", image: "/gokul.jpg", title: site.name, subtitle: "Say hello", note: "Usually replies within a day or two." }}
          >
            email
          </PreviewLink>
          .
        </p>
      </Reveal>

      {/* photos */}
      <Reveal nav="Photos" className="mt-9">
        <PhotoCarousel />
      </Reveal>

      {/* github heatmap: the same graph as the live site */}
      <Reveal nav="GitHub" className="mt-13">
        <ContributionGraph />
      </Reveal>

      {/* building: grouped rows of app icons, mono labels on the left */}
      <Reveal nav="Building" className="mt-13">
        <Heading>Building</Heading>
        <BuildingGroups groups={buildingGroups} />
      </Reveal>

      {/* articles: benji.org-style writing list, newest first */}
      <Reveal nav="Articles" className="mt-13">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-muted-foreground">Articles</h2>
          <Link href="/blog" className="text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground">
            All articles →
          </Link>
        </div>
        <YearList
          items={[...posts]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 6)
            .map((post, i) => ({
              key: post.slug,
              title: post.title,
              href: `/blog/${post.slug}`,
              date: post.date,
              badge: i === 0 ? "New" : undefined,
            }))}
        />
      </Reveal>

      {/* stack: original brand logos */}
      <Reveal nav="Stack" className="mt-13">
        <Heading>Stack</Heading>
        <ul className="flex flex-wrap gap-1.5">
          {stack.map((name) => (
            <li
              key={name}
              className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-[0.8125rem] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-border"
            >
              <TechIcon name={name} />
              {name}
            </li>
          ))}
        </ul>
      </Reveal>

      {/* experience */}
      <Reveal nav="Experience" className="mt-13">
        <Heading>Experience</Heading>
        <ul>
          {experience.map((e) => (
            <li key={e.org} className={row}>
              <span className="text-muted-foreground">{e.start}</span>
              <span className="flex items-start gap-2.5">
                <BrandTile>{orgLogo[e.mark]}</BrandTile>
                {/* "Founder" alone reads oddly, so name the org when the role doesn't */}
                <span className="min-w-0 text-foreground">
                  {e.role.includes(",") ? e.role : `${e.role}, ${e.org}`}
                  <span className="block text-[0.8125rem] text-muted-foreground">
                    {e.role.includes(",") ? e.org : e.tags?.slice(0, 3).join(" · ")}
                  </span>
                </span>
              </span>
              <span className="text-right text-muted-foreground">{e.end === "Present" ? "Now" : e.end}</span>
            </li>
          ))}
        </ul>
      </Reveal>

      {/* publications */}
      <Reveal nav="Publications" className="mt-13">
        <Heading>Publications</Heading>
        <ul>
          {publications.map((p) => (
            <li key={p.title} className={row}>
              <span className="text-muted-foreground">{p.date.split(" ").at(-1)}</span>
              <span className="min-w-0 text-foreground">
                {p.href ? (
                  <a href={p.href} target="_blank" rel="noreferrer" className="hover:text-muted-foreground">
                    {p.title}
                  </a>
                ) : (
                  p.title
                )}
                {p.award && <span className="ml-2 text-[0.8125rem] text-amber-600">{p.award.replace(" Award", "")}</span>}
                <span className="block text-[0.8125rem] text-muted-foreground">
                  {p.venue}
                  {p.place ? ` · ${p.place}` : ""}
                </span>
              </span>
              <span className="text-right tabular-nums text-muted-foreground">{p.date.split(" ")[0]}</span>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mt-13">
        <p className="text-muted-foreground">
          I take on a few projects a year. If you&apos;re building something that matters,{" "}
          <Link href="/contact" className="link text-foreground">
            let&apos;s talk
          </Link>
          .
        </p>
      </Reveal>
    </>
  );
}
