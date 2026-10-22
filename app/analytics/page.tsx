import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";
import { NowProjects } from "@/components/analytics/now-projects";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Live traffic for this site, and what I'm building right now.",
};

export default function AnalyticsPage() {
  return (
    <div className="arc">
      <Section>
        <h1 className="font-medium tracking-[-0.01em]">Analytics</h1>
        <p className="mt-1 text-muted-foreground">
          Live, cookieless numbers for this site from Umami. Updated every few minutes.
        </p>
      </Section>

      <Section delay={60} className="mt-10">
        <AnalyticsDashboard />
      </Section>

      <Section title="What I'm working on" delay={120}>
        <NowProjects />
      </Section>
    </div>
  );
}
