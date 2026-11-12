import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import { Section } from "@/components/section";
import { EmailLink } from "@/components/email-link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site stores about you.",
  alternates: alternates("/privacy"),
};

export default function PrivacyPage() {
  return (
    <>
      <Section>
        <h1>Privacy</h1>
        <p className="mt-1 text-muted-foreground">Short version: almost nothing.</p>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p>
          There are no ads and no trackers. I use Umami for analytics: it&apos;s cookieless,
          doesn&apos;t collect personal data, and only counts visits in aggregate.
        </p>
        <p>
          The eye number in the footer is how many times the page you&apos;re on has been
          viewed. To avoid counting you twice, your browser remembers which pages it has
          counted until you close the tab.
        </p>
        <p>
          When you react to a post, a random ID is stored in a cookie for a year. It is only
          used to cap how many reactions one browser can add. It isn&apos;t linked to your
          name, email or anything else.
        </p>
        <p>
          The GitHub heatmap on the home page loads my public contribution data directly in
          your browser. Emoji images are loaded from Emojipedia&apos;s CDN.
        </p>
        <p>
          A post with a video shows its thumbnail from YouTube. The player itself only loads
          when you press play, from YouTube&apos;s privacy-enhanced domain.
        </p>
        <p>
          If you ask the orb in the corner a question, it&apos;s sent to Anthropic&apos;s Claude to
          write the answer, and isn&apos;t saved on this site. To stop abuse, a scrambled version
          of your IP address counts your questions for an hour, then it&apos;s deleted.
        </p>
        <p>
          If you use the contact form, what you write is stored so I can reply, and is never
          shared or used for anything else.
        </p>
        <p>
          Your theme choice is saved in your browser&apos;s local storage and never
          leave your device.
        </p>
        <p>
          Questions? Email{" "}
          <EmailLink className="link" />
          .
        </p>
      </Section>
    </>
  );
}
