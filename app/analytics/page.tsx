import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import { Section } from "@/components/section";
import { AnalyticsView } from "@/components/analytics-view";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Public, anonymous traffic stats for this site.",
  alternates: alternates("/analytics"),
};

export default function AnalyticsPage() {
  return (
    <>
      <Section>
        <h1>Analytics</h1>
        <p className="mt-1 text-muted-foreground">
          Live traffic for this site. Public and anonymous: no cookies, no personal data.
        </p>
      </Section>
      <Section delay={50} className="mt-8">
        <AnalyticsView />
      </Section>
    </>
  );
}
