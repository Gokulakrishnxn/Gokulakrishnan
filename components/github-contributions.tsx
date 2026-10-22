"use client";

import dynamic from "next/dynamic";
import { site } from "@/lib/site";

// the heatmap reads today's date, so it renders on the client only
const GitHubActivity = dynamic(
  () => import("@/components/ui/github-activity").then((m) => m.GitHubActivity),
  { ssr: false, loading: () => <div className="h-[150px] rounded-xl bg-muted/60" /> },
);

const scale = ["var(--gh-0)", "var(--gh-1)", "var(--gh-2)", "var(--gh-3)", "var(--gh-4)"];

export function GitHubContributions() {
  return <GitHubActivity username={site.handle} accent={scale} cellSize={9} />;
}
