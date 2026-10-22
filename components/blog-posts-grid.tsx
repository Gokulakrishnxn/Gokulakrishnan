"use client";

import { BlogGrid, type BlogPost } from "@/components/blog-grid/blog-grid";

// getHref is a function, so it has to be passed from a client component
export function BlogPostsGrid({ posts, categories }: { posts: BlogPost[]; categories: string[] }) {
  return (
    <BlogGrid
      title="Blog"
      description="Notes on building products, AI and design."
      posts={posts}
      categories={categories}
      getHref={(post) => `/blog/${post.id}`}
    />
  );
}
