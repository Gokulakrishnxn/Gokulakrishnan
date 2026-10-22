import type { Metadata } from "next";
import { Section } from "@/components/section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach me.",
};

const channels = [
  { label: "Email", value: site.email, href: `mailto:${site.email}` },
  { label: "X", value: `@${site.handle}`, href: site.links.x },
  { label: "GitHub", value: site.handle, href: site.links.github },
  { label: "Quarix", value: "quarix.one", href: site.links.quarix },
];

export default function ContactPage() {
  return (
    <>
      <Section>
        <h1>Contact</h1>
        <p className="mt-1 text-muted-foreground">
          I&apos;m occasionally available for freelance work.
        </p>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p>
          If you have something interesting in mind, a product, a website or an AI agent
          for your business, I&apos;d love to hear about it. Email is the fastest way to
          reach me. I usually reply within a day or two.
        </p>
      </Section>

      <Section delay={100} className="mt-10">
        <ul>
          {channels.map((channel) => (
            <li key={channel.label} className="border-b border-border last:border-b-0">
              <a
                href={channel.href}
                {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group flex items-baseline justify-between gap-4 py-3 text-sm"
              >
                <span className="text-muted-foreground">{channel.label}</span>
                <span className="transition-opacity duration-150 group-hover:opacity-60">
                  {channel.value}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
