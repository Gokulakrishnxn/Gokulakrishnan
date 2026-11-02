import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

// every admin page reads the session cookie, so none of it can be instant
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="t-reveal">{children}</div>;
}
