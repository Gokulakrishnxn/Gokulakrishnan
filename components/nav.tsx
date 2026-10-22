"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { GitHubIcon, GKLogo } from "@/components/icons";
import { openCommandMenu } from "@/components/command-menu";
import { playSound } from "@/lib/sound";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const items = [
  { href: "/works", label: "Works" },
  { href: "/blog", label: "Blog" },
  { href: "/resume", label: "Resume" },
];

export function Nav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header className="relative flex items-center justify-between">
      <Link
        href="/"
        aria-label={`${site.name}, home`}
        className="-m-[7px] inline-flex rounded-md p-[7px] text-foreground transition-opacity duration-150 hover:opacity-60"
      >
        <GKLogo animated className="h-[18px] w-auto overflow-visible" />
      </Link>

      <nav aria-label="Main" className="flex items-center gap-1 text-sm">
        {/* inline links from 640px up; phones get the menu below */}
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "hidden h-8 items-center rounded-md px-2 transition-colors duration-150 sm:inline-flex",
              isActive(item.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        ))}

        <button
          type="button"
          onClick={openCommandMenu}
          data-no-tap
          aria-label="Search (⌘K)"
          className="inline-flex h-8 min-w-8 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-2 text-[0.8125rem] text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-150 hover:border-foreground/15 hover:text-foreground sm:ml-1.5 sm:pr-1.5 sm:pl-2.5"
        >
          <Search className="size-3.5" strokeWidth={2} aria-hidden />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden h-5 items-center gap-0.5 rounded-[5px] border border-border bg-background px-1.5 font-mono text-[0.6875rem] leading-none sm:inline-flex">
            <span className="text-[0.75rem]">⌘</span>K
          </kbd>
        </button>

        <a
          href={site.links.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="hidden size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground sm:inline-flex"
        >
          <GitHubIcon className="size-4" />
        </a>

        <MobileMenu pathname={pathname} isActive={isActive} />
      </nav>
    </header>
  );
}

// Phones: a menu button that drops a panel from the top-right (transitions.dev "Menu dropdown")
function MobileMenu({ pathname, isActive }: { pathname: string; isActive: (href: string) => boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // close when the route changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    playSound(open ? "close" : "open", { emphasis: "subtle" });
    setOpen(!open);
  };

  const links = [...items, { href: "/contact", label: "Contact" }];

  return (
    <div ref={root} className="sm:hidden">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        {/* transitions.dev "Icon swap" */}
        <span className="t-icon-swap" data-state={open ? "b" : "a"}>
          <Menu className="t-icon size-[18px]" data-icon="a" />
          <X className="t-icon size-[18px]" data-icon="b" />
        </span>
      </button>

      <div
        id="mobile-menu"
        className={cn("menu-panel absolute top-full right-0 left-0 z-40 mt-3", open && "is-open")}
        inert={!open}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.25)]">
          {links.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{ "--i": i } as React.CSSProperties}
              className={cn(
                "menu-item flex h-11 items-center justify-between rounded-xl px-3 text-[0.9375rem] transition-colors duration-150",
                isActive(item.href) ? "bg-muted text-foreground" : "text-foreground/80 hover:bg-muted/70",
              )}
            >
              {item.label}
              {isActive(item.href) && <span className="size-1.5 rounded-full bg-foreground" aria-hidden />}
            </Link>
          ))}
          <div className="my-1.5 h-px bg-border" />
          <a
            href={site.links.github}
            target="_blank"
            rel="noreferrer"
            style={{ "--i": links.length } as React.CSSProperties}
            className="menu-item flex h-11 items-center justify-between rounded-xl px-3 text-[0.9375rem] text-foreground/80 transition-colors duration-150 hover:bg-muted/70"
          >
            <span className="flex items-center gap-2.5">
              <GitHubIcon className="size-4" />
              GitHub
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </a>
        </div>
      </div>
    </div>
  );
}
