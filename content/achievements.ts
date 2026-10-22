// From the résumé (content/resume.ts), shaped for the home page

export type Publication = {
  title: string;
  authors: string;
  venue: string;
  place?: string;
  date: string;
  topics: string[];
  award?: string;
  /** where the paper can be read */
  href?: string;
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
    href: "https://www.researchgate.net/publication/406689596_Privacy-Preserving_Federated_Learning_Framework_for_Decentralized_Drone_Swarm_Exploration",
  },
];

export type Honor = {
  kind: "award" | "place" | "lead" | "events";
  title: string;
  org: string;
  detail: string;
  year?: string;
};

export const honors: Honor[] = [
  {
    kind: "award",
    title: "Best Paper Award",
    org: "IEEE International Conference, Singapore",
    detail: "For research in privacy-preserving federated learning.",
    year: "2025",
  },
  {
    kind: "place",
    title: "4th Place, Buildathon",
    org: "OpenAI Academy × NxtWave",
    detail: "Built REX Healthify, an AI health assistant, among 1,000+ participants.",
    year: "2025",
  },
  {
    kind: "lead",
    title: "Technical Lead",
    org: "Blue Screen Programming Club",
    detail: "Led the Innothon 2025 CodeArena hackathon with 1,000+ participants.",
    year: "2025",
  },
  {
    kind: "events",
    title: "Organiser",
    org: "Blue Screen Programming Club",
    detail: "Ran hands-on workshops that grew student engagement and programming skills.",
  },
];

export type Certification = {
  title: string;
  issuer: string;
  date: string;
  /** link to the credential, if there is one */
  href?: string;
  skills?: string[];
};

// Add certificates here and the Certifications section shows up on the home page, e.g.
// { title: "Generative AI with Large Language Models", issuer: "DeepLearning.AI", date: "Aug 2026", href: "https://…", skills: ["LLMs"] },
export const certifications: Certification[] = [];
