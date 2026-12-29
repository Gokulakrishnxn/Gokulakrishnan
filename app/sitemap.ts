import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { posts } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/resume", "/dog-eared", "/knowledge", ...projects.map((p) => `/${p.slug}`), ...posts().map((p) => `/writing/${p.id}`)].map((path) => ({ url: site.url + path }));
}
