"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { GitHubIcon, GmailLogo, LinkedInLogo, XIcon } from "@/components/icons";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const PAGES = [
  { href: "/", label: "About" },
  { href: "/blog", label: "Articles" },
  { href: "/resume", label: "Resume" },
  { href: "/contact", label: "Contact" },
];

const SOCIALS = [
  { href: site.links.x, label: "X", icon: <XIcon className="size-[15px]" /> },
  { href: site.links.github, label: "GitHub", icon: <GitHubIcon className="size-4" /> },
  { href: site.links.linkedin, label: "LinkedIn", icon: <LinkedInLogo className="size-4 rounded-[3px]" /> },
  { href: "/contact", label: "Email", icon: <GmailLogo className="size-[17px]" /> },
];

const PILL_SPRING = { type: "spring", stiffness: 480, damping: 34, mass: 0.6 } as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const panel = {
  hidden: { opacity: 0, scale: 0.94, y: -8, filter: "blur(8px)" },
  visible: {
    opacity: 1, scale: 1, y: 0, filter: "blur(0px)",
    transition: { duration: 0.36, ease: EASE_OUT, staggerChildren: 0.035, delayChildren: 0.05 },
  },
  exit: { opacity: 0, scale: 0.97, y: -4, filter: "blur(6px)", transition: { duration: 0.16 } },
};
const item = {
  hidden: { opacity: 0, y: 6, filter: "blur(3px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.3, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};

type NavSection = { id: string; title: string };

/**
 * Floating pill navigation.
 * At the top of a page it reads MENU and opens the site menu.
 * Once you scroll past the header on a page with [data-nav] sections, it becomes an
 * "island" showing the current section and reading progress, and opens a section list.
 */
export function PillNav() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [sections, setSections] = useState<NavSection[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [percent, setPercent] = useState(0);

  const { scrollYProgress } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  useMotionValueEvent(scrollYProgress, "change", (v) => setPercent(Math.round(v * 100)));

  // close the panel when the route changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Read sections from the page that is actually on screen. The new route's content can
  // arrive after the pathname changes, so re-scan whenever <main> changes and on scroll,
  // instead of once per route (which left the home page's sections on other pages).
  useEffect(() => {
    const main = document.querySelector("main");
    let frame = 0;

    const scan = () => {
      // Next keeps the previous page mounted but hidden for instant back-navigation,
      // so only count sections that are actually rendered
      const els = Array.from(document.querySelectorAll<HTMLElement>("main [data-nav]")).filter(
        (el) => el.id && el.getClientRects().length > 0,
      );
      const next = els.map((el) => ({ id: el.id, title: el.dataset.nav! }));
      setSections((prev) =>
        prev.length === next.length && prev.every((p, i) => p.id === next[i].id) ? prev : next,
      );

      setScrolled(window.scrollY > 160);
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      // the last sections can't scroll up to the reading line, so at the bottom of the page
      // the last one wins
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && els.length) current = els[els.length - 1].id;
      setActive(current ?? els[0]?.id ?? null);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    };

    scan();
    const mo = main ? new MutationObserver(schedule) : null;
    mo?.observe(main!, { childList: true, subtree: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      mo?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  const island = scrolled && sections.length > 0;

  // close on outside click and Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // switching modes closes whichever panel was open
  const [lastIsland, setLastIsland] = useState(island);
  if (lastIsland !== island) {
    setLastIsland(island);
    setOpen(false);
  }

  const activeTitle = sections.find((s) => s.id === active)?.title ?? "Contents";
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  function jump(id: string) {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    // glide with the page's smooth scroller when it's running, else native smooth scroll
    if (window.smoothScroll) window.smoothScroll.scrollTo(el, { offset: -72 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* dim the page while the site menu is open */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/[0.04] transition-opacity duration-300 dark:bg-black/20",
          open && !island ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div ref={root} className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center">
        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="pill-panel"
          aria-label={island ? `Sections, currently ${activeTitle}` : open ? "Close menu" : "Open menu"}
          initial={false}
          animate={{ width: island ? 180 : 116, height: island ? 32 : 34 }}
          transition={PILL_SPRING}
          className="pointer-events-auto relative flex items-center overflow-hidden liquid-glass rounded-full text-foreground transition-transform duration-200 active:scale-[0.97] outline-offset-4"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {island ? (
              <motion.span
                key="island"
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="flex w-full items-center justify-between pr-2 pl-3"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={activeTitle}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="truncate text-[11px] font-medium"
                    >
                      {activeTitle}
                    </motion.span>
                  </AnimatePresence>
                  <ChevronDown
                    className={cn("size-3.5 shrink-0 opacity-50 transition-transform duration-300", open && "rotate-180")}
                  />
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-[10px] font-medium tabular-nums">{percent}%</span>
                  <svg viewBox="0 0 36 36" className="size-3 -rotate-90" aria-hidden>
                    <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="5" className="opacity-15" />
                    <motion.circle
                      cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"
                      style={{ pathLength: ring }}
                    />
                  </svg>
                </span>
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="flex w-full items-center justify-between pr-3.5 pl-[3px]"
              >
                <Buddy />
                {/* MENU rolls up to CLOSE */}
                <span className="relative h-3.5 overflow-hidden text-[9px] font-semibold tracking-[0.14em]">
                  <span
                    className={cn(
                      "flex flex-col items-end transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
                      open && "-translate-y-3.5",
                    )}
                  >
                    <span className="h-3.5 leading-3.5">MENU</span>
                    <span className="h-3.5 leading-3.5">CLOSE</span>
                  </span>
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <AnimatePresence>
          {open && (
            <motion.div
              id="pill-panel"
              key={island ? "sections" : "menu"}
              variants={panel}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ transformOrigin: "top center" }}
              className="pointer-events-auto mt-2 w-[min(88vw,272px)] liquid-glass rounded-[24px] p-1.5 text-foreground"
            >
              {island ? (
                <ul data-lenis-prevent className="flex max-h-[min(60vh,340px)] flex-col gap-0.5 overflow-y-auto overscroll-contain">
                  {sections.map((s) => {
                    const on = s.id === active;
                    return (
                      <motion.li key={s.id} variants={item}>
                        <button
                          type="button"
                          onClick={() => jump(s.id)}
                          aria-current={on ? "location" : undefined}
                          className={cn(
                            "flex h-10 w-full items-center justify-between rounded-[14px] px-3.5 text-left text-[14px] transition-colors duration-150 active:scale-[0.98]",
                            on ? "bg-foreground/[0.08] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" : "opacity-60 hover:bg-foreground/[0.05] hover:opacity-100",
                          )}
                        >
                          {s.title}
                          {on && <Check className="size-3.5 opacity-60" />}
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              ) : (
                <nav aria-label="Main">
                  <ul className="flex flex-col gap-0.5">
                    {PAGES.map((p) => {
                      const on = isCurrent(p.href);
                      return (
                        <motion.li key={p.href} variants={item}>
                          <Link
                            href={p.href}
                            onClick={() => setOpen(false)}
                            aria-current={on ? "page" : undefined}
                            className={cn(
                              "flex h-11 items-center justify-between rounded-[14px] px-3.5 text-[15px] transition-colors duration-150 active:scale-[0.98]",
                              on ? "bg-foreground/[0.08] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" : "opacity-60 hover:bg-foreground/[0.05] hover:opacity-100",
                            )}
                          >
                            {p.label}
                            {on && <Check className="size-3.5 opacity-60" />}
                          </Link>
                        </motion.li>
                      );
                    })}
                  </ul>
                  <motion.div variants={item} className="mx-2 my-1.5 h-px bg-foreground/10" />
                  <motion.div variants={item} className="flex items-center justify-center gap-1 pb-0.5">
                    {SOCIALS.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        aria-label={s.label}
                        {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                        className="grid size-10 place-items-center rounded-full opacity-70 transition-[opacity,background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-foreground/[0.08] hover:opacity-100"
                      >
                        {s.icon}
                      </a>
                    ))}
                  </motion.div>
                </nav>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

/** Little face in the pill: its eyes follow the pointer and blink now and then. */
function Buddy() {
  const ref = useRef<HTMLSpanElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = Math.min(1, d / 120) * 1.5;
      setLook({ x: (dx / d) * k, y: (dy / d) * k });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className="grid size-6 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#3a3a3a,#0b0b0b_70%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
    >
      <span
        className="pill-blink flex gap-[3px] transition-transform duration-150 ease-out"
        style={{ transform: `translate(${look.x}px, ${look.y}px)` }}
      >
        <i className="block size-[3.5px] rounded-full bg-white" />
        <i className="block size-[3.5px] rounded-full bg-white" />
      </span>
    </span>
  );
}
