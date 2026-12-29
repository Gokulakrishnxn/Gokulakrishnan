import type { ReactNode } from "react";

/* Work on the home page: one line each, and what opens under it. The resume has its own, more formal text in content/resume.ts. */

type Job = { name: string; as: string; when: string; child?: boolean; href?: string; line: ReactNode; points?: ReactNode[] };

export const work: Job[] = [
  {
    name: "Bnry Labs", as: "AI engineer", when: "2026 – Present",
    href: "https://thebinaryholdings.com/",
    line: "I own retrieval and grounding: how a question is understood, how context is gathered, and how answers stay tied to evidence.",
  },
  {
    name: "Quarix", as: "studio", when: "2023 – Present",
    href: "https://www.quarix.one/",
    line: "A small studio that designs and builds websites, AI agents and mobile apps. More than fifty clients so far.",
  },
  {
    name: "Centre for Vision & Eye Surgery", as: "Navalur, Chennai", when: "Freelance",
    href: "https://centreforvision.in/",
    line: "A model that predicts the uptake of Stellest lenses for myopia, to help ophthalmologists plan treatment.",
    points: [
      <>Trained it on <b>251+ patient records</b>, to assess risk and forecast how treatment will turn out.</>,
      <>Designed the dashboard, where doctors read a patient’s risk from live charts.</>,
      <>Automated the PDF reports, which recommend treatment from the patient’s history and the model’s predictions.</>,
    ],
  },
  {
    name: "Hindustan Institute", as: "B.Tech, AI and data science", when: "2022 – 2026",
    href: "https://www.hindustanuniv.ac.in/",
    line: "B.Tech in Computer Science, specialising in AI and data science. Chennai. CGPA 8.26 out of 10.",
  },
  {
    name: "Query routing", as: "the right model per question, IEEE", when: "Mar 2026", child: true,
    line: <>“A Web-Based Intelligent Query Routing Framework for Heterogeneous Large Language Model Orchestration”, IEEE International Conference, March 2026.</>,
    points: [
      <>Reads each question and sends it to the model that suits it: GPT-4, Claude 3.5 or Llama 3. <b>93.7% accuracy.</b></>,
      <>A light classifier, built on keywords and a complexity score, decides in <b>under 20 ms</b>.</>,
      <><b>42% cheaper and 39% faster</b> than sending everything to one model, across 100 test questions.</>,
      <>Serverless, on Next.js 14 and Vercel Edge Functions, with answers streamed over Server-Sent Events.</>,
      <>Redacts personal information (PII), guards against prompt injection and scales to <b>10,000 concurrent requests</b>.</>,
    ],
  },
  {
    name: "Drone swarms", as: "learning without sharing data, Best Paper", when: "Nov 2025", child: true,
    line: <><a href="https://www.researchgate.net/publication/406689596_Privacy-Preserving_Federated_Learning_Framework_for_Decentralized_Drone_Swarm_Exploration">“Privacy-Preserving Federated Learning Framework for Decentralized Drone Swarm Exploration”</a>, IEEE International Conference, Singapore, November 2025. Best Paper Award. <a href="https://github.com/Gokulakrishnxn/Decentralized-FL-Drones">Code</a>.</>,
    points: [
      <>Drones explore a space together with <b>no central control</b>, and each one’s data stays private.</>,
      <>Frontier-based exploration, with Federated Averaging (FedAvg) to combine what every drone learns.</>,
      <>A 3D voxel world of rooms and obstacles, with LiDAR simulated by spherical ray marching, 8 m range.</>,
      <>A live 3D view of the flight paths, the area covered and how the swarm coordinates.</>,
    ],
  },
];
