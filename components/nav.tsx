"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
        className="-m-1 inline-flex rounded-md p-1 text-foreground transition-opacity duration-150 hover:opacity-60"
      >
        <GKLogo animated className="h-[18px] w-auto overflow-visible" />
      </Link>

      <nav className="flex items-center gap-1 text-sm">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-2 py-1 transition-colors duration-150",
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
          aria-label="Open command menu"
          className="ml-1 inline-flex h-7 items-center gap-0.5 rounded-md border border-border bg-surface px-1.5 font-mono text-xs text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-150 hover:text-foreground"
        >
          <span className="text-[0.8rem]">⌘</span>K
        </button>

        <a
          href={site.links.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="ml-1 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <GitHubIcon className="size-4" />
        </a>
      </nav>
    </header>
  );
}
