export type Source = {
  title: string;
  /** one or two lines on what I learned from it */
  description: string;
  href: string;
  /** groups the list; sources with the same topic sit together */
  topic: string;
};

// the places I learn from. Add one by appending an entry; the page groups by topic
export const sources: Source[] = [
  {
    title: "benji.org",
    description: "The site I had open while designing this one. One narrow column, short first-person lines, no hero.",
    href: "https://benji.org",
    topic: "Design",
  },
  {
    title: "Bear Blog",
    description: "Proof that a blog can be a plain list of posts, newest first, and nothing else.",
    href: "https://bearblog.dev",
    topic: "Design",
  },
  {
    title: "transitions.dev",
    description: "CSS transition snippets with consistent durations and easing. Where my timing tokens come from.",
    href: "https://transitions.dev",
    topic: "Motion",
  },
  {
    title: "Next.js docs",
    description: "The framework this site runs on. I read the guide for each feature before I use it.",
    href: "https://nextjs.org/docs",
    topic: "Engineering",
  },
  {
    title: "shadcn/ui",
    description: "Components you copy into your project and own, instead of a library you fight.",
    href: "https://ui.shadcn.com",
    topic: "Engineering",
  },
];
