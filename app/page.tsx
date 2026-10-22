import Image from "next/image";
import { Mail } from "lucide-react";
import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, FinlioLogo, GitHubIcon, KivoLogo, QuarixLogo, VerifiedBadge, XIcon } from "@/components/icons";
import Link from "next/link";
import { ExperienceList } from "@/components/experience-list";
import { CertificationsList } from "@/components/certifications-list";
import { HonorsList } from "@/components/honors-list";
import { PublicationsList } from "@/components/publications-list";
import { certifications } from "@/content/achievements";
import { ContributionGraph } from "@/components/contribution-graph";
import { PreviewLink } from "@/components/preview-link";
import { Section } from "@/components/section";
import { StackList } from "@/components/stack-list";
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
        <p>I was born in Cuddalore and now live in Chennai.</p>
        <p>
          I currently work at Bnry Labs as an AI Engineer, building{" "}
          <PreviewLink
            href="/blog/aria"
            icon={<BnryLogo />}
            preview={{ kind: "banner", image: "/blog/aria.svg", title: "ARIA", note: "A research assistant that answers with sources." }}
          >
            ARIA
          </PreviewLink>{" "}
          for The Binary Holdings.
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
          , a small studio that builds websites, AI agents and mobile apps. On the side
          I&apos;m building{" "}
          <PreviewLink
            href={site.links.finlio}
            icon={<FinlioLogo />}
            preview={{ kind: "banner", image: "/works/finlio.png", title: "Finlio", note: "Know why your money moved." }}
          >
            Finlio
          </PreviewLink>
          , a personal finance teammate, and{" "}
          <PreviewLink
            href="/works/kivo"
            icon={<KivoLogo />}
            preview={{ kind: "banner", image: "/works/kivo.svg", title: "Kivo", note: "On-device dictation for macOS." }}
          >
            Kivo
          </PreviewLink>
          , an on-device dictation tool.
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
          , specialising in AI and Data Science. I&apos;m an engineer at heart and I like
          shipping polished products.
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
            href={`mailto:${site.email}`}
            icon={<Mail strokeWidth={2} />}
            preview={{ kind: "profile", image: "/gokul.jpg", title: site.name, subtitle: site.email, note: "Usually replies within a day or two." }}
          >
            email
          </PreviewLink>
          .
        </p>
      </Section>

      <Section delay={100}>
        <ContributionGraph />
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

      <Section title="Publications" delay={250}>
        <PublicationsList />
      </Section>

      <Section title="Honors & Leadership" delay={300}>
        <HonorsList />
      </Section>

      {certifications.length > 0 && (
        <Section title="Certifications" delay={350}>
          <CertificationsList />
        </Section>
      )}
    </>
  );
}
