import data from "./posts.json";

export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  cover: string;
};

// the list lives in posts.json so the Gemini publisher can append to it in a commit
export const posts: Post[] = data;

const BASE_CATEGORIES = ["Design", "Product", "AI"];

// fixed tabs first, then any category a new post brought in
export const categories = [
  ...BASE_CATEGORIES,
  ...new Set(posts.map((post) => post.category).filter((c) => !BASE_CATEGORIES.includes(c))),
];

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}
