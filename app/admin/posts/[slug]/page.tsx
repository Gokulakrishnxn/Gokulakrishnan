import { EditorPage } from "@/components/admin/editor-page";

export default function EditPostPage({ params }: PageProps<"/admin/posts/[slug]">) {
  return <EditorPage load={params.then(({ slug }) => ({ kind: "post" as const, slug }))} />;
}
