import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PostEditor } from "@/components/admin/post-editor";
import { adminEnabled, requireAdmin } from "@/lib/admin/auth";
import { draftsEnabled, getDraft } from "@/lib/admin/drafts";
import { canPublish, explainGitHubError, readPostSource, toHeader } from "@/lib/blog/publish";

type Load = { kind: "new" } | { kind: "draft"; id: string; notice?: string } | { kind: "post"; slug: string };

// the session check and the GitHub or Redis read both happen per request, behind Suspense
export function EditorPage({ load }: { load: Promise<Load> }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Editor load={load} />
    </Suspense>
  );
}

async function Editor({ load }: { load: Promise<Load> }) {
  // the password may be added after a build, so check it per request
  await connection();
  if (!adminEnabled()) notFound();
  await requireAdmin();
  const what = await load;
  const shared = { canPublish: canPublish(), draftsEnabled: draftsEnabled() };

  if (what.kind === "draft") {
    const draft = await getDraft(what.id);
    if (!draft) notFound();
    return (
      <PostEditor
        {...shared}
        key={draft.id}
        target={{ draftId: draft.id }}
        header={toHeader(draft)}
        body={draft.body}
        notice={what.notice}
      />
    );
  }

  if (what.kind === "post") {
    let source: Awaited<ReturnType<typeof readPostSource>> = null;
    try {
      source = canPublish() ? await readPostSource(what.slug) : null;
    } catch (err) {
      console.error(err);
      return (
        <p role="alert" className="text-[0.8125rem] text-red-600 dark:text-red-400">
          {explainGitHubError(err) ?? "Couldn't read this post from GitHub."}{" "}
          <Link href="/admin" className="link">
            Back to posts
          </Link>
        </p>
      );
    }
    if (!source) notFound();
    const { post, body } = source;
    return (
      <PostEditor
        {...shared}
        key={post.slug}
        target={{ slug: post.slug }}
        header={toHeader({ ...post, link: post.slug })}
        body={body}
      />
    );
  }

  return <PostEditor {...shared} target={{}} header={toHeader({ category: "Engineering" })} body="" />;
}
