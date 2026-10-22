export type Experience = {
  role: string;
  org: string;
  href?: string;
  when: string;
  lines: string[];
};

export const experience: Experience[] = [
  {
    role: "AI Engineer",
    org: "Bnry Labs, The Binary Holdings",
    when: "Present",
    lines: [
      "Work on ARIA, a research assistant that answers with sources.",
      "Own the retrieval and grounding side: how a question is understood, how context is gathered, how answers stay tied to evidence.",
    ],
  },
  {
    role: "Founder",
    org: "Quarix",
    href: "https://www.quarix.one",
    when: "Ongoing",
    lines: [
      "A design and development studio building websites, AI agents and mobile apps for businesses.",
      "Started as freelance work, 50+ clients so far.",
    ],
  },
  {
    role: "B.Tech, CSE (AI & Data Science)",
    org: "Hindustan Institute of Technology and Science",
    when: "Student",
    lines: [
      "Member of Blue Screen Programming Club.",
      "Best Paper Award for research work.",
    ],
  },
];
