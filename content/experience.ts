export type Experience = {
  org: string;
  role: string;
  mark: "bnry" | "quarix" | "hits";
  href?: string;
  start: string;
  end: string;
  lines: string[];
};

export const experience: Experience[] = [
  {
    org: "The Binary Holdings",
    role: "AI Engineer, Bnry Labs",
    mark: "bnry",
    start: "2026",
    end: "Present",
    lines: [
      "Work on ARIA, a research assistant that answers with sources.",
      "Own the retrieval and grounding side: how a question is understood, how context is gathered, how answers stay tied to evidence.",
    ],
  },
  {
    org: "Quarix",
    role: "Founder",
    mark: "quarix",
    href: "https://www.quarix.one",
    start: "2023",
    end: "Present",
    lines: [
      "A design and AI engineering studio building websites, AI agents and mobile apps for businesses.",
      "Started as freelance work, 50+ clients so far.",
    ],
  },
  {
    org: "Hindustan Institute of Technology and Science",
    role: "B.Tech, CSE (AI & Data Science) Student",
    mark: "hits",
    href: "https://www.hindustanuniv.ac.in",
    start: "2022",
    end: "2026",
    lines: [
      "Member of Blue Screen Programming Club.",
      "Best Paper Award for research work.",
    ],
  },
];
