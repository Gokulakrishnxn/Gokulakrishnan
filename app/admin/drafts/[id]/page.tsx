import { EditorPage } from "@/components/admin/editor-page";

export default function DraftPage({ params, searchParams }: PageProps<"/admin/drafts/[id]">) {
  const load = Promise.all([params, searchParams]).then(([{ id }, { unpublished }]) => ({
    kind: "draft" as const,
    id,
    notice: unpublished ? "Taken off the blog. It's a draft now." : undefined,
  }));
  return <EditorPage load={load} />;
}
