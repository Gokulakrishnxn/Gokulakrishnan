import data from "./posts.json";

export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
};

// the list lives in posts.json so the Gemini publisher can append to it in a commit
export const posts: Post[] = data;

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}
