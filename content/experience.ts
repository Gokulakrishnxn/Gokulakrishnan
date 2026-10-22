export type Experience = {
  org: string;
  role: string;
  logo: string;
  href?: string;
  when: string;
  lines: string[];
};

export const experience: Experience[] = [
  {
    org: "The Binary Holdings",
    role: "AI Engineer, Bnry Labs",
    logo: "/logos/binary.png",
    when: "Present",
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
    when: "Ongoing",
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
    when: "Student",
    lines: [
      "Member of Blue Screen Programming Club.",
      "Best Paper Award for research work.",
    ],
  },
];
