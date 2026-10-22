export type Experience = {
  org: string;
  role: string;
  logo: string;
  href?: string;
  start: string;
  end: string;
  lines: string[];
};

export const experience: Experience[] = [
  {
    org: "The Binary Holdings",
    role: "AI Engineer, Bnry Labs",
    logo: "/logos/binary.png",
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
    logo: "/logos/quarix.png",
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
    role: "B.Tech, CSE (AI & Data Science)",
    logo: "/logos/hits.png",
    href: "https://www.hindustanuniv.ac.in",
    start: "2022",
    end: "2026",
    lines: [
      "Member of Blue Screen Programming Club.",
      "Best Paper Award for research work.",
    ],
  },
];
