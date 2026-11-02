import { getPost, posts } from "@/content/posts";
import { ogCard, ogSize } from "@/lib/og";
import { formatLongDate } from "@/lib/site";

export const alt = "Blog post";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return ogCard({
    eyebrow: post ? `${post.category} · ${formatLongDate(post.date)}` : "Blog",
    title: post?.title ?? "Blog",
  });
}
