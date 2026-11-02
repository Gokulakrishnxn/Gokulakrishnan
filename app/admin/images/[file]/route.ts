import { isAdmin } from "@/lib/admin/auth";
import { readImage } from "@/lib/blog/publish";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp" };

// serves a just-uploaded image to the preview before Vercel has deployed it
export async function GET(_req: Request, ctx: RouteContext<"/admin/images/[file]">) {
  const { file } = await ctx.params;
  const type = TYPES[file.split(".").pop() ?? ""];
  if (!type || !/^[a-z0-9-]+\.[a-z]+$/.test(file) || !(await isAdmin())) {
    return new Response("Not found", { status: 404 });
  }
  const bytes = await readImage(file).catch(() => null);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" },
  });
}
