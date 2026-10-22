export interface BlogAuthor {
  name: string;
  avatar?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  category: string;
  /** Minutes */
  readTime: number;
  author: BlogAuthor;
  image?: { src: string; alt: string };
  featured?: boolean;
  /** Paragraphs for the in-place reader, used only when no `getHref` is passed */
  body?: string[];
}

// The site passes real posts from the server; these keep the block usable on its own.
export const blogCategories: string[] = [];
export const blogPosts: BlogPost[] = [];
