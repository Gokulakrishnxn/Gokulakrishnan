import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <header className="head"><h1>Page not found</h1><span className="meta">404</span></header>
      <div className="prose"><p>Nothing is folded here. <Link href="/">Go back home</Link>.</p></div>
    </main>
  );
}
