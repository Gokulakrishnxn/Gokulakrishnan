// From the résumé (content/resume.ts), shaped for the home page

export type Publication = {
  title: string;
  authors: string;
  venue: string;
  place?: string;
  date: string;
  topics: string[];
  award?: string;
};

export const publications: Publication[] = [
  {
    title: "A Web-Based Intelligent Query Routing Framework for Heterogeneous Large Language Model Orchestration",
    authors: "Gokulakrishnan S",
    venue: "IEEE International Conference",
    date: "Mar 2026",
    topics: ["LLM routing", "Serverless", "Edge"],
  },
  {
    title: "Privacy-Preserving Federated Learning Framework for Decentralized Drone Swarm Exploration",
    authors: "Gokulakrishnan",
    venue: "IEEE International Conference",
    place: "Singapore",
    date: "Nov 2025",
    topics: ["Federated learning", "Drone swarms", "Privacy"],
    award: "Best Paper Award",
  },
];

export type Honor = {
  kind: "award" | "place" | "lead" | "events";
  stat: string;
  title: string;
  org: string;
  detail: string;
  year?: string;
};

export const honors: Honor[] = [
  {
    kind: "award",
    stat: "Best Paper",
    title: "Best Paper Award",
    org: "IEEE International Conference, Singapore",
    detail: "For research in privacy-preserving federated learning.",
    year: "2025",
  },
  {
    kind: "place",
    stat: "4th of 1,000+",
    title: "Buildathon finalist",
    org: "OpenAI Academy × NxtWave",
    detail: "Built REX Healthify, an AI health assistant, among 1,000+ participants.",
    year: "2025",
  },
  {
    kind: "lead",
    stat: "1,000+",
    title: "Technical Lead",
    org: "Blue Screen Programming Club",
    detail: "Led the Innothon 2025 CodeArena hackathon with 1,000+ participants.",
    year: "2025",
  },
  {
    kind: "events",
    stat: "Workshops",
    title: "Organiser",
    org: "Technical events",
    detail: "Ran hands-on workshops that grew student engagement and programming skills.",
  },
];
