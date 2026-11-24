import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { site } from "@/lib/site";
import { landingSlugs } from "@/lib/project-media";

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = posts.reduce<string>((latest, p) => (p.date > latest ? p.date : latest), site.updated);
  const pages = [
    { path: "", priority: 1, lastModified: site.updated },
    { path: "/blog", priority: 0.9, lastModified: latestPost },
    { path: "/resume", priority: 0.7, lastModified: site.updated },
    { path: "/knowledge", priority: 0.5, lastModified: site.updated },
    { path: "/contact", priority: 0.5, lastModified: site.updated },
    { path: "/privacy", priority: 0.2, lastModified: site.updated },
    { path: "/analytics", priority: 0.2, lastModified: site.updated },
  ].map(({ path, priority, lastModified }) => ({ url: `${site.url}${path}`, lastModified, priority }));
  const blog = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: post.date,
    priority: 0.8,
  }));
  const products = [...landingSlugs, "clipy"].map((slug) => ({
    url: `${site.url}/projects/${slug}`,
    lastModified: site.updated,
    priority: 0.7,
  }));
  return [...pages, ...products, ...blog];
}
