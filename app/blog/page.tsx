import type { Metadata } from "next";
import { Section } from "@/components/section";
import { YearList } from "@/components/year-list";
import { posts } from "@/content/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on building products, AI and design.",
};

export default function BlogPage() {
  return (
    <>
      <Section>
        <h1>Blog</h1>
        <p className="mt-1 text-muted-foreground">Notes on building products, AI and design.</p>
      </Section>
      <Section title="Writing" delay={50} className="mt-10">
        <YearList
          items={posts.map((post) => ({
            key: post.slug,
            title: post.title,
            href: `/blog/${post.slug}`,
            date: post.date,
          }))}
        />
      </Section>
    </>
  );
}
