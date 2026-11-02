import { EditorPage } from "@/components/admin/editor-page";

export default function NewPostPage() {
  return <EditorPage load={Promise.resolve({ kind: "new" as const })} />;
}
