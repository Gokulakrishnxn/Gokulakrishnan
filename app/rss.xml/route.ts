import { posts } from "@/content/posts";
import { site } from "@/lib/site";

// RSS 2.0 feed of the blog. Reads only the bundled post list, so it's built
// once per deploy, and a post Gemini publishes shows up with the next build.

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const rfc822 = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();

export async function GET() {
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const feed = `${site.url}/rss.xml`;

  const items = ordered
    .map((post) => {
      const url = `${site.url}/blog/${post.slug}`;
      return `    <item>
      <title>${xml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(post.date)}</pubDate>
      <category>${xml(post.category)}</category>
      <description>${xml(post.summary)}</description>
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(site.name)}</title>
    <link>${site.url}/blog</link>
    <description>Notes on building products, AI and design.</description>
    <language>en</language>
    <atom:link href="${feed}" rel="self" type="application/rss+xml"/>
    ${ordered[0] ? `<lastBuildDate>${rfc822(ordered[0].date)}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
