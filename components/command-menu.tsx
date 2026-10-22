"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Command } from "cmdk";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Copy,
  FileText,
  Home,
  Layers,
  Mail,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";
import { GitHubIcon, XIcon } from "@/components/icons";
import { posts } from "@/content/posts";
import { projects } from "@/content/projects";
import { decodeEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const OPEN_EVENT = "command-menu:open";
const CLOSE_MS = 150;

export function openCommandMenu() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type Phase = "closed" | "opening" | "open" | "closing";

export function CommandMenu() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [phase, setPhase] = useState<Phase>("closed");
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const show = useCallback(() => {
    playSound("open", { emphasis: "subtle" });
    setPhase("opening");
  }, []);
  const hide = useCallback(() => {
    if (phaseRef.current === "closed" || phaseRef.current === "closing") return;
    playSound("close", { emphasis: "subtle" });
    setPhase("closing");
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (phaseRef.current === "open" || phaseRef.current === "opening") hide();
        else show();
      }
      if (event.key === "Escape") hide();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, [show, hide]);

  // mount first, then flip to .is-open on the next frame so the transition runs
  useEffect(() => {
    if (phase === "opening") {
      const id = requestAnimationFrame(() => setPhase("open"));
      return () => cancelAnimationFrame(id);
    }
    if (phase === "closing") {
      const id = window.setTimeout(() => setPhase("closed"), CLOSE_MS);
      return () => window.clearTimeout(id);
    }
  }, [phase]);

  const run = useCallback(
    (action: () => void) => {
      hide();
      action();
    },
    [hide],
  );

  if (phase === "closed") return null;

  const isOpen = phase === "open";
  const external = (href: string) => () => window.open(href, "_blank", "noopener");

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <div
        aria-hidden
        onClick={hide}
        className={cn(
          "t-backdrop absolute inset-0 bg-black/10 backdrop-blur-[2px] dark:bg-black/40",
          isOpen && "is-open",
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className={cn(
          "t-modal relative w-full max-w-[32rem] overflow-hidden rounded-xl border border-border bg-surface shadow-[0_16px_48px_-12px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.02)]",
          isOpen && "is-open",
          phase === "closing" && "is-closing",
        )}
      >
        <Command loop label="Command menu">
          <Command.Input
            autoFocus
            placeholder="Type a command or search…"
            className="h-12 border-b border-border px-4 text-base placeholder sm:text-[0.875rem]:text-muted-foreground"
          />
          <Command.List className="max-h-[min(60vh,22rem)] overflow-y-auto overscroll-contain p-1.5 text-sm">
            <Command.Empty className="px-3 py-6 text-center text-muted-foreground">
              Nothing found.
            </Command.Empty>

            <Command.Group heading="Pages">
              <Item icon={Home} onSelect={() => run(() => router.push("/"))}>
                Home
              </Item>
              <Item icon={Layers} onSelect={() => run(() => router.push("/works"))}>
                Works
              </Item>
              <Item icon={BookOpen} onSelect={() => run(() => router.push("/blog"))}>
                Blog
              </Item>
              <Item icon={BarChart3} onSelect={() => run(() => router.push("/analytics"))}>
                Analytics
              </Item>
              <Item icon={FileText} onSelect={() => run(() => router.push("/resume"))}>
                Resume
              </Item>
              <Item icon={Mail} onSelect={() => run(() => router.push("/contact"))}>
                Contact
              </Item>
            </Command.Group>

            <Command.Group heading="Writing">
              {posts.map((post) => (
                <Item
                  key={post.slug}
                  icon={FileText}
                  value={`post ${post.title}`}
                  onSelect={() => run(() => router.push(`/blog/${post.slug}`))}
                >
                  {post.title}
                </Item>
              ))}
            </Command.Group>

            <Command.Group heading="Works">
              {projects.map((project) => (
                <Item
                  key={project.slug}
                  icon={ArrowUpRight}
                  value={`work ${project.name}`}
                  onSelect={() => run(() => router.push(`/works/${project.slug}`))}
                >
                  {project.name}
                  <span className="ml-2 text-muted-foreground">{project.tagline}</span>
                </Item>
              ))}
            </Command.Group>

            <Command.Group heading="Links">
              <Item icon={GitHubIcon} onSelect={() => run(external(site.links.github))}>
                GitHub
              </Item>
              <Item icon={XIcon} onSelect={() => run(external(site.links.x))}>
                X
              </Item>
              <Item
                icon={Copy}
                onSelect={() =>
                  run(() => {
                    navigator.clipboard?.writeText(decodeEmail());
                    playSound("success", { emphasis: "subtle" });
                  })
                }
              >
                Copy email
              </Item>
            </Command.Group>

            <Command.Group heading="Theme">
              <Item icon={Sun} onSelect={() => run(() => setTheme("light"))}>
                Light
              </Item>
              <Item icon={Moon} onSelect={() => run(() => setTheme("dark"))}>
                Dark
              </Item>
              <Item icon={Monitor} onSelect={() => run(() => setTheme("system"))}>
                System
              </Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function Item({
  icon: Icon,
  children,
  value,
  onSelect,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  value?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex items-center gap-2.5 rounded-md px-3 py-2"
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{children}</span>
    </Command.Item>
  );
}
