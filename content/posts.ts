export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  cover: string;
};

export const posts: Post[] = [
  {
    slug: "designing-this-portfolio",
    category: "Design",
    cover: "/blog/designing-this-portfolio.svg",
    title: "How I designed this portfolio",
    date: "2026-10-22",
    summary:
      "The references, the rules, the small details, and every library this site runs on.",
  },
  {
    slug: "design-websites-ai",
    category: "Design",
    cover: "/blog/design-websites-ai.svg",
    title: "How I design websites using AI",
    date: "2026-09-30",
    summary:
      "I'm not a natural designer. Here's how I go from an idea to a website that doesn't look like everyone else's.",
  },
  {
    slug: "finlio",
    category: "Product",
    cover: "/blog/finlio.svg",
    title: "Finlio",
    date: "2026-08-05",
    summary: "One view of your money. A brief before the market opens.",
  },
  {
    slug: "aria",
    category: "AI",
    cover: "/blog/aria.svg",
    title: "ARIA",
    date: "2026-07-22",
    summary: "A research assistant that answers with sources, not vibes.",
  },
];

export const categories = ["Design", "Product", "AI"];

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}
