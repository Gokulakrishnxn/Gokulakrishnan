import { FooterPet } from "./footer-pet";
import { Views } from "./views";

/** `views` shows the view count. Only the home page is counted, so only the home page shows it. */
export function Footer({ views }: { views?: boolean }) {
  return (
    <footer className="foot">
      <FooterPet />
      <div className="foot-end">
        {views && <Views />}
        <span>© 2026 Gokulakrishnan</span>
      </div>
    </footer>
  );
}
