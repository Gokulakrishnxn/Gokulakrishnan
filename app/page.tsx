import Image from "next/image";
import { Mail } from "lucide-react";
import { HindustanLogo } from "@/components/hindustan-logo";
import { siResearchgate } from "simple-icons";
import { BnryLogo, FinlioLogo, GitHubIcon, KivoLogo, QuarixLogo, VerifiedBadge, XIcon } from "@/components/icons";
import Link from "next/link";
import { ExperienceList } from "@/components/experience-list";
import { CertificationsList } from "@/components/certifications-list";
import { IeeeMark, PublicationsList } from "@/components/publications-list";
import { certifications } from "@/content/achievements";
import { stack } from "@/content/stack";
import { ContributionGraph } from "@/components/contribution-graph";
import { PreviewLink } from "@/components/preview-link";
import { Section } from "@/components/section";
import { SectionHeader, type HeaderChip } from "@/components/section-header";
import { StackList } from "@/components/stack-list";
import { TechIcon } from "@/components/tech-icon";
import { homeGraph, JsonLd } from "@/lib/seo";
import { formatLongDate, site } from "@/lib/site";

// the icons in each section header; Stack shows six and counts the rest in a +N pill
const stackChips: HeaderChip[] = ["React", "TypeScript", "Next.js", "Tailwind", "Vercel", "Rust"]
  .filter((name) => stack.includes(name))
  .map((name) => ({ label: name, icon: <TechIcon name={name} className="size-3.5" /> }));

const experienceChips: HeaderChip[] = [
  { label: "Bnry Labs", icon: <BnryLogo className="size-3.5" /> },
  { label: "Quarix", icon: <QuarixLogo className="size-3.5" /> },
  { label: "Hindustan Institute of Technology and Science", icon: <HindustanLogo className="size-4" /> },
];

const publicationChips: HeaderChip[] = [
  { label: "IEEE", icon: <IeeeMark className="h-[7px] w-auto text-[#00629B] dark:text-[#5aa9dc]" />, wide: true },
  {
    label: "ResearchGate",
    icon: (
      <svg viewBox="0 0 24 24" fill="#00CCBB" className="size-3.5">
        <path d={siResearchgate.path} />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <>
      <JsonLd data={homeGraph()} />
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
            <h1 className="flex items-center gap-1 text-[0.875rem] font-medium tracking-[-0.01em]">
              {site.name}
              <span title="Verified" className="verified inline-flex">
                <VerifiedBadge className="size-[15px]" />
              </span>
            </h1>
            <p className="mt-0.5 text-muted-foreground">
              Updated {formatLongDate(site.updated)}
            </p>
          </div>
        </div>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p className="text-foreground">I build things that think.</p>
        <p>At Bnry Labs, I&apos;m an AI Engineer.</p>
        <p>
          I run{" "}
          <PreviewLink
            href={site.links.quarix}
            icon={<QuarixLogo />}
            preview={{ kind: "banner", image: "/works/quarix.png", title: "Quarix", note: "Design and AI engineering studio." }}
          >
            Quarix
          </PreviewLink>
          , a small studio that designs and builds websites, AI agents and mobile apps.
          Small team. High standards. No shortcuts. 50+ clients.
        </p>
        <p>
          On the side, I&apos;m building{" "}
          <PreviewLink
            href={site.links.finlio}
            icon={<FinlioLogo />}
            preview={{ kind: "banner", image: "/works/finlio.png", title: "Finlio", note: "Know why your money moved." }}
          >
            Finlio
          </PreviewLink>
          , which tells you why your money moved, not just that it did. And{" "}
          <PreviewLink
            href="https://www.trykivo.space/"
            icon={<KivoLogo />}
            preview={{ kind: "banner", image: "/works/kivo.svg", title: "Kivo", note: "On-device dictation for macOS." }}
          >
            Kivo
          </PreviewLink>
          , dictation that runs entirely on your Mac. Your voice never leaves your machine.
        </p>
        <p>
          I studied Computer Science at{" "}
          <PreviewLink
            href="https://www.hindustanuniv.ac.in"
            icon={<HindustanLogo />}
            preview={{ kind: "profile", image: "/logos/hits.png", title: "Hindustan Institute of Technology and Science", subtitle: "Chennai, India", note: "B.Tech CSE, AI & Data Science" }}
          >
            Hindustan Institute of Technology and Science
          </PreviewLink>
          , specialising in AI and Data Science. My research on drone swarms won a Best
          Paper award.
        </p>
        <p>
          I believe software should feel simple, even when it isn&apos;t. That&apos;s the
          part I care about most.
        </p>
        <p>
          You can find me on{" "}
          <PreviewLink
            href={site.links.x}
            icon={<XIcon />}
            label="X"
            preview={{ kind: "profile", image: "/previews/x.jpg", title: site.name, subtitle: `@${site.handle} on X`, note: "Building in public." }}
          />{" "}
          and{" "}
          <PreviewLink
            href={site.links.github}
            icon={<GitHubIcon />}
            preview={{ kind: "profile", image: "/previews/github.png", title: site.handle, subtitle: "github.com", note: "Code and side projects." }}
          >
            GitHub
          </PreviewLink>
          , or reach me via{" "}
          <PreviewLink
            href="/contact"
            icon={<Mail strokeWidth={2} />}
            preview={{ kind: "profile", image: "/gokul.jpg", title: site.name, subtitle: "Say hello", note: "Usually replies within a day or two." }}
          >
            email
          </PreviewLink>
          .
        </p>
      </Section>

      <Section delay={100}>
        <ContributionGraph />
      </Section>

      <Section delay={150}>
        <SectionHeader title="Stack" note="what I use" chips={stackChips} rest={stack.length - stackChips.length} />
        <StackList />
        <div className="mt-6 space-y-4">
          <p>
            Tools change. Taste doesn&apos;t. I pick whatever ships the best product, and I
            learn whatever it takes to understand it all the way down.
          </p>
          <p>
            I take on a few projects a year. If you&apos;re building something that
            matters,{" "}
            <Link href="/contact" className="link">
              let&apos;s talk
            </Link>
            .
          </p>
        </div>
      </Section>

      <Section delay={200}>
        <SectionHeader title="Experience" note="where I've been" chips={experienceChips} />
        <ExperienceList />
      </Section>

      <Section delay={250}>
        <SectionHeader title="Publications" note="what I've published" chips={publicationChips} side="right" />
        <PublicationsList />
      </Section>

      {certifications.length > 0 && (
        <Section title="Certifications" delay={350}>
          <CertificationsList />
        </Section>
      )}
    </>
  );
}
