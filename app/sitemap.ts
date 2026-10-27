import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/works", "/blog", "/resume", "/contact", "/privacy", "/playground"].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: site.updated,
  }));
  const blog = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: post.date,
  }));
  return [...pages, ...blog];
}
