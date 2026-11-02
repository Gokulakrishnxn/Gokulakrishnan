import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { projects } from "@/content/projects";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = posts.reduce<string>((latest, p) => (p.date > latest ? p.date : latest), site.updated);
  const pages = [
    { path: "", priority: 1, lastModified: site.updated },
    { path: "/blog", priority: 0.9, lastModified: latestPost },
    { path: "/works", priority: 0.8, lastModified: site.updated },
    { path: "/resume", priority: 0.7, lastModified: site.updated },
    { path: "/contact", priority: 0.5, lastModified: site.updated },
    { path: "/privacy", priority: 0.2, lastModified: site.updated },
  ].map(({ path, priority, lastModified }) => ({ url: `${site.url}${path}`, lastModified, priority }));
  const works = projects.map((project) => ({
    url: `${site.url}/works/${project.slug}`,
    lastModified: site.updated,
    priority: 0.7,
  }));
  const blog = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: post.date,
    priority: 0.8,
  }));
  return [...pages, ...works, ...blog];
}
