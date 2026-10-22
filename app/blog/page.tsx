import type { Metadata } from "next";
import { BlogPostsGrid } from "@/components/blog-posts-grid";
import { categories, posts } from "@/content/posts";
import { getReadingMinutes } from "@/lib/headings";
import { site } from "@/lib/site";
import type { BlogPost } from "@/components/blog-grid/blog-grid";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on building products, AI and design.",
};

export default function BlogPage() {
  const items: BlogPost[] = posts.map((post) => ({
    id: post.slug,
    title: post.title,
    excerpt: post.summary,
    date: post.date,
    category: post.category,
    readTime: getReadingMinutes(post.slug),
    author: { name: site.name, avatar: "/gokul.jpg" },
    image: { src: post.cover, alt: "" },
  }));

  return (
    <div className="t-reveal">
      <BlogPostsGrid posts={items} categories={categories} />
    </div>
  );
}
