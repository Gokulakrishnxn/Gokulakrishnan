"use server";

import { redirect } from "next/navigation";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import rehypeSlug from "rehype-slug";
import { mdxComponents } from "@/mdx-components";
import { isAdmin, signIn, signOut } from "@/lib/admin/auth";
import { putDraft, removeDraft } from "@/lib/admin/drafts";
import {
  deletePost,
  explainGitHubError,
  imagePreviewUrl,
  parseHeader,
  PublishError,
  savePost,
  toSafeMdx,
  uploadImage,
  validateDraft,
  type Fields,
} from "@/lib/blog/publish";

// which post the editor holds: a draft in Redis, a published post, or neither (new)
export type Target = { draftId?: string; slug?: string };
export type Result = { error?: string; savedAt?: string };

const SIGNED_OUT = { error: "You've been signed out. Log in again in another tab, then retry." };

function problem(err: unknown): Result {
  if (!(err instanceof PublishError)) console.error(err);
  return { error: explainGitHubError(err) ?? "Something went wrong saving to GitHub. Try again." };
}

function readFields(header: string, body: string): Fields {
  return { ...parseHeader(header), body };
}

export async function loginAction(_: string | null, form: FormData) {
  const error = await signIn(String(form.get("password") ?? ""));
  if (error) return error;
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin");
}

export async function publishAction(target: Target, header: string, body: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  let slug: string;
  try {
    const draft = validateDraft(readFields(header, body), { isNew: !target.slug });
    ({ slug } = await savePost(draft, target.slug));
    if (target.draftId) await removeDraft(target.draftId);
  } catch (err) {
    return problem(err);
  }
  redirect(`/admin?done=${target.slug ? "updated" : "published"}&post=${slug}`);
}

export async function saveDraftAction(target: Target, header: string, body: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  let id: string;
  try {
    const fields = readFields(header, body);
    if (!fields.title && !body.trim()) return { error: "Write something first." };
    id = await putDraft(fields, target.draftId);
    // a published post saved as a draft comes off the blog
    if (target.slug) {
      try {
        await deletePost(target.slug);
      } catch (err) {
        await removeDraft(id);
        throw err;
      }
    }
  } catch (err) {
    return problem(err);
  }
  if (target.draftId) return { savedAt: new Date().toISOString() };
  redirect(`/admin/drafts/${id}${target.slug ? "?unpublished=1" : ""}`);
}

export async function deleteAction(target: Target): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  try {
    if (target.slug) await deletePost(target.slug);
    else if (target.draftId) await removeDraft(target.draftId);
  } catch (err) {
    return problem(err);
  }
  redirect("/admin?done=deleted");
}

// renders the post the way the blog will, from the same escaped MDX
export async function previewAction(header: string, body: string) {
  if (!(await isAdmin())) return null;
  const title = header.match(/^\s*title\s*:\s*(.*)$/im)?.[1].trim() ?? "";
  const { default: Content } = await evaluate(toSafeMdx(body, title), { ...runtime, rehypePlugins: [rehypeSlug] });
  return (
    <Content
      components={{
        ...mdxComponents,
        // eslint-disable-next-line @next/next/no-img-element -- same markup the blog renders
        img: ({ src, alt }) => <img src={imagePreviewUrl(String(src ?? ""))} alt={alt ?? ""} />,
      }}
    />
  );
}

export async function uploadImageAction(form: FormData): Promise<Result & { markdown?: string }> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const file = form.get("image");
  if (!(file instanceof File)) return { error: "Pick an image." };
  try {
    const { src, alt } = await uploadImage(new Uint8Array(await file.arrayBuffer()), file.name);
    return { markdown: `![${alt.replace(/[[\]]/g, "")}](${src})` };
  } catch (err) {
    return problem(err);
  }
}
