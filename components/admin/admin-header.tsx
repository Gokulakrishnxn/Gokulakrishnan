import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";

export function AdminHeader() {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div>
        <h1 className="text-[0.9375rem] font-medium">Posts</h1>
        <div className="mt-1 flex gap-3 text-[0.8125rem] text-muted-foreground">
          <Link href="/blog" className="link">
            View blog
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="link cursor-pointer">
              Log out
            </button>
          </form>
        </div>
      </div>
      <Link
        href="/admin/new"
        className="inline-flex h-8 items-center rounded-full bg-foreground px-3.5 text-[0.8125rem] text-background transition-opacity duration-150 hover:opacity-85"
      >
        New post
      </Link>
    </div>
  );
}
