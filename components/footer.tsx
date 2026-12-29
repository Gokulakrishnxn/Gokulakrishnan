import Link from "next/link";
import { FooterPet } from "./footer-pet";
import { Views } from "./views";

/** `views` shows the view count. Only the home page is counted, so only the home page shows it. */
export function Footer({ views }: { views?: boolean }) {
  return (
    <footer className="foot">
      <FooterPet />
      <div className="foot-end">
        {views && <Views />}
        <Link className="book" href="/knowledge" aria-label="Knowledge base" title="Knowledge base">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
            <path className="book-page" d="M12 7a4 4 0 0 1 4-4h4.500v13H15a3 3 0 0 0-3 3" />
          </svg>
        </Link>
        <span className="owner">© 2026<span> Gokulakrishnan</span></span>
      </div>
    </footer>
  );
}
