import type { CSSProperties, ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Heatmap } from "@/components/heatmap";
import { LinkPreviews } from "@/components/link-previews";
import { Platforms } from "@/components/platforms";
import { Profile } from "@/components/profile";
import { Row } from "@/components/row";
import { Work } from "@/components/work";
import { previews } from "@/content/previews";
import { projects } from "@/content/projects";
import { posts } from "@/lib/content";
import { contributions } from "@/lib/github";
import { icons } from "@/lib/icons";
import { monthYear, site } from "@/lib/site";

export const revalidate = 3600;

function Group({ label, i, children }: { label: string; i: number; children: ReactNode }) {
  return <section className="group fade" style={{ "--i": i } as CSSProperties}><h2>{label}</h2>{children}</section>;
}

export default async function Home() {
  const github = await contributions();
  return (
    <main className="page">
      <header className="top fade"><Profile /></header>

      <Group label="About" i={2}>
        <LinkPreviews className="about" cards={{ bnry: previews.bnry, quarix: previews.quarix }}>
          <p className="lead">I was born in Tamil Nadu, India, and I still live here.</p>
          <p>I build the part of AI that keeps answers tied to the evidence. I’m an AI engineer on the <a data-peek="bnry" href="https://thebinaryholdings.com/">Bnry Labs</a> team at The Binary Holdings, where I own retrieval and grounding. I write about design, money, and why almost everyone picks 37. Most of it starts with something I built.</p>
          <p>I also run <a data-peek="quarix" href="https://www.quarix.one/">Quarix</a>, a studio for AI agents, websites and mobile apps. Its first client was a local café. More than fifty have followed.</p>
        </LinkPreviews>
      </Group>

      <Group label="Elsewhere" i={3}>
        <ul className="marks">
          <Row icon={icons.x} name="X" desc="@Gokulakrishnxn" handle href="https://x.com/Gokulakrishnxn" />
          <Row icon={icons.github} name="GitHub" desc="Gokulakrishnxn" handle href="https://github.com/Gokulakrishnxn" />
          <Row icon={icons.linkedin} name="LinkedIn" desc="in/gokulakrishnxn" handle href="https://linkedin.com/in/gokulakrishnxn/" />
          <Row icon={icons.email} name="Email" desc="I usually reply within a day or two" href={site.contact} />
        </ul>
      </Group>

      <Group label="GitHub" i={4}><Heatmap days={github.days} total={github.total} /></Group>

      <Group label="Building" i={5}>
        <ul>{projects.map((p) => <Row key={p.slug} logo={p.logo} name={p.name} desc={p.line} href={`/${p.slug}`} meta={<Platforms on={p.platforms} />} isNew={p.isNew} />)}</ul>
      </Group>

      <Group label="Work" i={6}><Work /></Group>

      <Group label="Writing" i={7}>
        <ul>{posts().map((p) => <Row key={p.id} name={p.title} desc={p.line} href={`/writing/${p.id}`} meta={monthYear(p.date)} />)}</ul>
      </Group>

      <Group label="Reading" i={8}>
        <ul><Row name="Dog-eared" desc="the pages I folded so I could find them again" href="/dog-eared" /></ul>
      </Group>

      <Footer views />
    </main>
  );
}
