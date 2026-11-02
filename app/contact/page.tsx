import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { Section } from "@/components/section";
import { EmailAddress } from "@/components/email-address";
import { EmailLink } from "@/components/email-link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Occasionally available for freelance: websites, AI agents, mobile apps and SaaS.",
  alternates: alternates("/contact"),
};

const channels = [
  { label: "X", value: `@${site.handle}`, href: site.links.x },
  { label: "LinkedIn", value: "in/gokulakrishnxn", href: site.links.linkedin },
  { label: "Quarix", value: "quarix.one", href: site.links.quarix },
];

export default function ContactPage() {
  return (
    <>
      <Section>
        <h1>Contact</h1>
        <p className="mt-1 inline-flex items-center gap-2 text-muted-foreground">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#30a14e] opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-[#30a14e]" />
          </span>
          Occasionally available for freelance
        </p>
      </Section>

      <Section delay={50} className="mt-8">
        <p>
          I take on a small number of freelance projects — websites, AI agents, mobile apps,
          and SaaS, usually through Quarix. If you have something interesting in mind, I&apos;d
          love to hear about it.
        </p>
      </Section>

      <Section delay={100} className="mt-12">
        <ContactForm />
      </Section>

      <Section title="Other ways to reach me" delay={150}>
        <ul>
          <li className="border-b border-border">
            <EmailLink className="group flex items-center justify-between gap-4 py-3 text-sm">
              <span className="text-muted-foreground">Email</span>
              <span className="flex min-w-0 items-center gap-1.5">
                <EmailAddress />
                <ArrowUpRight className="size-3.5 shrink-0 text-faint transition-transform duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </EmailLink>
          </li>
          {channels.map((channel) => (
            <li key={channel.label} className="border-b border-border last:border-b-0">
              <a
                href={channel.href}
                {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group flex items-center justify-between gap-4 py-3 text-sm"
              >
                <span className="text-muted-foreground">{channel.label}</span>
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate transition-opacity duration-150 group-hover:opacity-60">
                    {channel.value}
                  </span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-faint transition-transform duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
