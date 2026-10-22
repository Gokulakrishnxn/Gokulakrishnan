"use client";

import { useState } from "react";
import { BlogGrid, type BlogPost } from "@/components/blog-grid/blog-grid";
import { SideRail } from "@/components/side-rail";
import { RailToc } from "@/components/ui/rail-toc";

const PAGE_SIZE = 6;

// getHref is a function, so it has to be passed from a client component
export function BlogPostsGrid({ posts, categories }: { posts: BlogPost[]; categories: string[] }) {
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);

  // mirror the grid's order (newest first, featured on page one) so the rail matches the cards
  const filtered = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((post) => category === "All" || post.category === category);
  const featured = filtered.length > 1;
  const rest = featured ? filtered.slice(1) : filtered;
  const visible = [
    ...(featured && page === 1 ? filtered.slice(0, 1) : []),
    ...rest.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  ];

  return (
    <div className="relative">
      <SideRail>
        {visible.length > 0 && (
          <RailToc
            key={`${category}-${page}`}
            items={visible.map((post) => ({ id: `post-${post.id}`, label: post.title }))}
            offset={160}
            title={category === "All" ? "Posts" : category}
            className="w-full! text-[0.8125rem]"
          />
        )}
      </SideRail>

      <BlogGrid
        title="Blog"
        description="Notes on building products, AI and design."
        posts={posts}
        categories={categories}
        category={category}
        onCategoryChange={setCategory}
        page={page}
        onPageChange={setPage}
        pageSize={PAGE_SIZE}
        getHref={(post) => `/blog/${post.id}`}
      />
    </div>
  );
}
