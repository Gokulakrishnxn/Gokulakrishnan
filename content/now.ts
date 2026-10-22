// What Gokul is working on right now. Acsah uses this to answer "what is he building?".
// progress: 0–100, or null to show "In progress" without a number.
// repo: "owner/name" on GitHub; daily bars come from its commits. Private repos need GITHUB_TOKEN.
export type NowProject = {
  slug: string;
  name: string;
  note: string;
  status: "active" | "building" | "paused";
  progress: number | null;
  repo?: string;
};

export const nowProjects: NowProject[] = [
  {
    slug: "kivo",
    name: "Kivo",
    note: "On-device dictation for macOS. What I'm building right now.",
    status: "active",
    progress: null,
    repo: "Gokulakrishnxn/Kivo",
  },
  {
    slug: "finlio",
    name: "Finlio",
    note: "Personal finance teammate, with a brief before the market opens.",
    status: "building",
    progress: 50,
  },
];
