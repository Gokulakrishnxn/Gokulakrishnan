import Link from "next/link";
import { FooterPet } from "@/components/footer-pet";
import { LocalTime } from "@/components/local-time";
import { SoundToggle } from "@/components/sound-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { PageViews } from "@/components/page-views";
import { site } from "@/lib/site";

const links = [
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/llm.txt", label: "llm.txt" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border pt-6 text-[0.8125rem] text-muted-foreground">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex items-center gap-2">
          <span>
            <LocalTime timeZone={site.location.timeZone} /> in {site.location.city},{" "}
            {site.location.country}
          </span>
          <FooterPet timeZone={site.location.timeZone} />
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <PageViews href="/analytics" />
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-8 items-center transition-colors duration-150 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <span className="flex items-center gap-1">
            <SoundToggle />
            <ThemeToggle />
          </span>
        </div>
      </div>
    </footer>
  );
}
