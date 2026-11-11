export type Experience = {
  org: string;
  role: string;
  mark: "bnry" | "quarix" | "hits";
  href?: string;
  start: string;
  end: string;
  lines: string[];
  /** pills under the entry; always visible, even when the entry is closed */
  tags?: string[];
};

export const experience: Experience[] = [
  {
    org: "The Binary Holdings",
    role: "AI Engineer, Bnry Labs",
    mark: "bnry",
    start: "2026",
    end: "Present",
    lines: [
      "Own retrieval and grounding: how a question is understood, how context is gathered, how answers stay tied to evidence.",
    ],
    tags: ["Retrieval", "Grounding", "LLMs"],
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
    tags: ["Design", "Websites", "AI agents", "Mobile apps"],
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
    tags: ["AI & Data Science", "Python", "Machine learning", "Federated learning"],
  },
];
