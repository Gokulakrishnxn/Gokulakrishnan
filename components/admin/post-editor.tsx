"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  deleteAction,
  previewAction,
  publishAction,
  saveDraftAction,
  type Result,
  type Target,
} from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type Props = {
  target: Target;
  header: string;
  body: string;
  canPublish: boolean;
  draftsEnabled: boolean;
  notice?: string;
};

const button =
  "inline-flex h-8 items-center rounded-full px-3.5 text-[0.8125rem] transition-[opacity,background-color] duration-150 disabled:opacity-50";

// Bear's editor: an attribute box, then the post in Markdown, with publish and draft buttons below
export function PostEditor({ target, header: initialHeader, body: initialBody, canPublish, draftsEnabled, notice }: Props) {
  const [header, setHeader] = useState(initialHeader);
  const [body, setBody] = useState(initialBody);
  const [preview, setPreview] = useState<ReactNode | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(
    notice ? { text: notice } : null,
  );
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState({ header: initialHeader, body: initialBody });
  // set while an action may redirect away, so the unsaved-changes warning stays quiet
  const leaving = useRef(false);
  const dirty = header !== saved.header || body !== saved.body;

  const isPublished = Boolean(target.slug);
  const status = isPublished ? "Published" : target.draftId ? "Draft" : "New post";

  function run(action: () => Promise<Result | undefined>) {
    setMessage(null);
    startTransition(async () => {
      leaving.current = true;
      const result = await action();
      leaving.current = false;
      if (result?.error) setMessage({ text: result.error, error: true });
      else if (result?.savedAt) {
        setSaved({ header, body });
        const time = new Date(result.savedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        setMessage({ text: `Saved at ${time}` });
      }
    });
  }

  const publish = () => {
    run(() => publishAction(target, header, body));
  };
  const saveDraft = () => {
    if (isPublished && !confirm("Take this post off the blog and keep it as a draft?")) return;
    run(() => saveDraftAction(target, header, body));
  };
  const remove = () => {
    if (!confirm(isPublished ? "Delete this post from the blog?" : "Delete this draft?")) return;
    run(() => deleteAction(target));
  };
  const togglePreview = () => {
    if (preview) return setPreview(null);
    startTransition(async () => setPreview((await previewAction(header, body)) ?? null));
  };

  // ⌘S saves: a draft stays a draft, a published post updates
  const shortcut = useRef<() => void>(() => {});
  useEffect(() => {
    shortcut.current = isPublished ? publish : draftsEnabled ? saveDraft : () => {};
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        shortcut.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!leaving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin"
          className="-my-1.5 inline-flex min-h-8 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Posts
        </Link>
        <span className="text-[0.8125rem] text-faint">
          {status}
          {dirty && " · unsaved"}
        </span>
      </div>

      <label htmlFor="post-header" className="mt-8 block text-[0.8125rem] text-faint">
        Attributes
      </label>
      <textarea
        id="post-header"
        value={header}
        onChange={(e) => setHeader(e.target.value)}
        spellCheck={false}
        rows={5}
        className="mt-2 w-full resize-none rounded-lg border border-border bg-muted/50 px-3 py-2.5 font-mono text-[0.8125rem] leading-6 outline-none [field-sizing:content] focus:border-foreground/30"
      />
      <p className="mt-1.5 text-[0.75rem] text-faint">
        link sets the URL of a new post. category is one of Design, Product, AI, Life, Engineering. date is
        YYYY-MM-DD; leave it empty for today.
      </p>

      {preview ? (
        <div className="prose-post mt-10 min-h-[50vh]">{preview}</div>
      ) : (
        <>
          <label htmlFor="post-body" className="sr-only">
            Post, in Markdown
          </label>
          <textarea
            id="post-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write in Markdown. ## for sections."
            className="mt-8 min-h-[55vh] w-full resize-none bg-transparent leading-7 outline-none [field-sizing:content] placeholder:text-faint"
          />
        </>
      )}

      <div className="sticky bottom-0 -mx-4 mt-6 flex flex-wrap items-center gap-2 border-t border-border bg-background/90 px-4 py-3 backdrop-blur">
        <button
          type="button"
          onClick={publish}
          disabled={pending || !canPublish}
          title={canPublish ? undefined : "Add GITHUB_TOKEN to publish"}
          className={cn(button, "bg-foreground text-background hover:opacity-85")}
        >
          {isPublished ? "Save changes" : "Publish"}
        </button>
        {draftsEnabled && (
          <button
            type="button"
            onClick={saveDraft}
            disabled={pending || (isPublished && !canPublish)}
            className={cn(button, "border border-border hover:bg-muted")}
          >
            {isPublished ? "Unpublish to draft" : "Save draft"}
          </button>
        )}
        <button type="button" onClick={togglePreview} disabled={pending} className={cn(button, "hover:bg-muted")}>
          {preview ? "Edit" : "Preview"}
        </button>

        <span
          role="status"
          className={cn(
            "min-w-0 flex-1 truncate text-[0.8125rem]",
            message?.error ? "text-red-600 dark:text-red-400" : "text-muted-foreground",
          )}
        >
          {pending ? "Working…" : message?.text}
        </span>

        {(target.slug || target.draftId) && (
          <button
            type="button"
            onClick={remove}
            disabled={pending || (isPublished && !canPublish)}
            className="text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-red-600 disabled:opacity-50"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
