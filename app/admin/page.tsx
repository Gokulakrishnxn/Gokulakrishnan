import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { posts as builtPosts } from "@/content/posts";
import { AdminHeader } from "@/components/admin/admin-header";
import { LoginForm } from "@/components/admin/login-form";
import { adminEnabled, isAdmin } from "@/lib/admin/auth";
import { draftsEnabled, listDrafts } from "@/lib/admin/drafts";
import { canPublish, explainGitHubError, readPublishedPosts } from "@/lib/blog/publish";
import { formatShortDate } from "@/lib/site";

const NOTICES: Record<string, string> = {
  published: "Published. It goes live in about a minute, once Vercel deploys.",
  updated: "Saved. The change goes live in about a minute.",
  deleted: "Deleted.",
};

// Bear's dashboard: drafts on top, then everything published, newest first
export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <Gate searchParams={searchParams} />
    </Suspense>
  );
}

async function Gate({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  // the password may be added after a build, so check it per request
  await connection();
  if (!adminEnabled()) notFound();
  if (!(await isAdmin())) return <LoginForm />;

  const { done, post } = await searchParams;
  // the repo is the source of truth; the built list stands in until a token works
  const problems: string[] = [];
  const [published, drafts] = await Promise.all([
    canPublish()
      ? readPublishedPosts().catch((err) => {
          console.error(err);
          problems.push(explainGitHubError(err) ?? "Couldn't read the posts from GitHub.");
          return builtPosts;
        })
      : builtPosts,
    listDrafts().catch((err) => {
      console.error(err);
      problems.push("Couldn't read drafts from Redis.");
      return [];
    }),
  ]);
  const notice = typeof done === "string" ? NOTICES[done] : undefined;

  return (
    <>
      <AdminHeader />

      {notice && (
        <p role="status" className="mt-6 rounded-lg bg-muted px-3 py-2 text-[0.8125rem]">
          {notice}
          {typeof post === "string" && done !== "deleted" && (
            <>
              {" "}
              <a href={`/blog/${post}`} className="link text-muted-foreground">
                View post ↗
              </a>
            </>
          )}
        </p>
      )}

      {problems.map((problem) => (
        <p key={problem} role="alert" className="mt-6 rounded-lg bg-red-500/10 px-3 py-2 text-[0.8125rem] text-red-600 dark:text-red-400">
          {problem}
        </p>
      ))}

      {!canPublish() && (
        <p className="mt-6 text-[0.8125rem] text-muted-foreground">
          Read-only: add <code>GITHUB_TOKEN</code> in Vercel to publish from here.
        </p>
      )}

      {drafts.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[0.8125rem] text-faint">Drafts</h2>
          <PostRows
            rows={drafts.map((d) => ({
              key: d.id,
              href: `/admin/drafts/${d.id}`,
              title: d.title || "Untitled",
              date: d.updatedAt.slice(0, 10),
            }))}
          />
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-[0.8125rem] text-faint">Published</h2>
        <PostRows
          rows={[...published]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((p) => ({ key: p.slug, href: `/admin/posts/${p.slug}`, title: p.title, date: p.date }))}
        />
      </section>

      {!draftsEnabled() && (
        <p className="mt-10 text-[0.8125rem] text-muted-foreground">Drafts need Redis; without it, posts publish straight away.</p>
      )}
    </>
  );
}

function PostRows({ rows }: { rows: { key: string; href: string; title: string; date: string }[] }) {
  if (rows.length === 0) return <p className="mt-3 text-muted-foreground">Nothing yet.</p>;
  return (
    <ul className="mt-3 space-y-3">
      {rows.map((row) => (
        <li key={row.key} className="flex gap-5 sm:gap-8">
          <time
            dateTime={row.date}
            className="w-24 shrink-0 font-mono text-[0.8125rem] leading-6 text-muted-foreground tabular-nums"
          >
            {formatShortDate(row.date)}
          </time>
          <Link href={row.href} className="link leading-6">
            {row.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
