"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { GitHubIcon, GKLogo } from "@/components/icons";
import { openCommandMenu } from "@/components/command-menu";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const items = [
  { href: "/works", label: "Works" },
  { href: "/blog", label: "Blog" },
  { href: "/resume", label: "Resume" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between">
      <Link
        href="/"
        aria-label={`${site.name}, home`}
        className="-m-[7px] inline-flex rounded-md p-[7px] text-foreground transition-opacity duration-150 hover:opacity-60"
      >
        <GKLogo animated className="h-[18px] w-auto overflow-visible" />
      </Link>

      <nav className="flex items-center gap-0.5 text-sm sm:gap-1">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex h-8 items-center rounded-md px-1.5 transition-colors duration-150 sm:px-2",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={openCommandMenu}
          data-no-tap
          aria-label="Search (⌘K)"
          className="ml-1 inline-flex h-8 min-w-8 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-2 text-[0.8125rem] sm:ml-1.5 sm:pr-1.5 sm:pl-2.5 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-150 hover:border-foreground/15 hover:text-foreground"
        >
          <Search className="size-3.5" strokeWidth={2} aria-hidden />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden h-5 items-center sm:inline-flex gap-0.5 rounded-[5px] border border-border bg-background px-1.5 font-mono text-[0.6875rem] leading-none">
            <span className="text-[0.75rem]">⌘</span>K
          </kbd>
        </button>

        <a
          href={site.links.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <GitHubIcon className="size-4" />
        </a>
      </nav>
    </header>
  );
}
