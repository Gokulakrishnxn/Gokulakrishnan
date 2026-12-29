/* The resume, on the page and in the PDF. After a change here, run `pnpm resume:pdf` to redraw the PDF. */

export type Entry = {
  title: string;
  /** The line under the title: the job, the degree or where a paper was presented. */
  role?: string;
  when?: string;
  links?: { text: string; href: string }[];
  points?: string[];
};

export const person = { name: "Gokulakrishnan", title: "AI Engineer", place: "Tamil Nadu, India" };

export const contact = [
  { text: "gokulakrishnanai96@gmail.com", href: "mailto:gokulakrishnanai96@gmail.com" },
  { text: "+91 74182 32796", href: "tel:+917418232796" },
  { text: "linkedin.com/in/gokulakrishnxn", href: "https://linkedin.com/in/gokulakrishnxn/" },
  { text: "github.com/Gokulakrishnxn", href: "https://github.com/Gokulakrishnxn" },
  { text: "gokulakrishnan.dev", href: "https://www.gokulakrishnan.dev" },
];

export const sections: { label: string; entries: Entry[] }[] = [
  {
    label: "Experience",
    entries: [
      {
        title: "Bnry Labs, The Binary Holdings", role: "AI Engineer", when: "2026 – Present",
        points: ["Own retrieval and grounding: how questions are understood, context is gathered and answers stay tied to evidence."],
      },
      {
        title: "Quarix", role: "Design and AI Engineering Studio", when: "2023 – Present",
        points: [
          "Design and build websites, AI agents and mobile apps for businesses.",
          "Grew the studio from freelance work to more than 50 clients.",
        ],
      },
      {
        title: "Centre for Vision & Eye Surgery, Chennai", role: "Freelance AI Developer",
        points: [
          "Developed a clinical platform that predicts Stellest lens uptake in myopia, helping ophthalmologists plan treatment.",
          "Trained machine learning models on 251+ patient records to assess risk and forecast treatment outcomes.",
          "Designed a dashboard with live charts that lets doctors read each patient’s risk quickly.",
          "Automated PDF clinical reports with treatment recommendations based on patient history and model predictions.",
        ],
      },
    ],
  },
  {
    label: "Research and Publications",
    entries: [
      {
        title: "A Web-Based Intelligent Query Routing Framework for Heterogeneous Large Language Model Orchestration",
        role: "IEEE International Conference, March 2026", when: "Sep 2025 – Jan 2026",
        points: [
          "Designed a system that classifies each query and routes it to GPT-4, Claude 3.5 or Llama 3 with 93.7% accuracy.",
          "Developed a lightweight classifier, using keyword matching and complexity scoring, that decides in under 20 ms.",
          "Reduced cost by 42% and latency by 39% against a single-model setup, across 100 test queries.",
          "Built a serverless backend on Next.js 14 and Vercel Edge Functions, with streaming, PII redaction and prompt injection protection, scaling to 10,000 concurrent requests.",
        ],
      },
      {
        title: "Privacy-Preserving Federated Learning Framework for Decentralized Drone Swarm Exploration",
        role: "IEEE International Conference, Singapore, November 2025. Best Paper Award", when: "Sep 2025 – Nov 2025",
        links: [
          { text: "Paper", href: "https://www.researchgate.net/publication/406689596_Privacy-Preserving_Federated_Learning_Framework_for_Decentralized_Drone_Swarm_Exploration" },
          { text: "Code", href: "https://github.com/Gokulakrishnxn/Decentralized-FL-Drones" },
        ],
        points: [
          "Proposed a framework that lets drones explore together without central control, keeping each drone’s data private.",
          "Developed frontier-based exploration and applied Federated Averaging (FedAvg) to combine the drones’ models.",
          "Built a 3D voxel environment with obstacles and simulated LiDAR using spherical ray marching, with an 8 m range.",
          "Created real-time 3D visualisation of flight paths, coverage and swarm coordination.",
        ],
      },
    ],
  },
  {
    label: "Projects",
    entries: [
      {
        title: "REX Healthify", role: "AI Health Assistant. 4th place, OpenAI Academy × NxtWave Buildathon", when: "Oct 2025 – Nov 2025",
        points: [
          "Developed a health assistant with Gemini for medical guidance, health records and finding a doctor in an emergency.",
          "Added medication reminders, voice interaction and NFC access to critical health data.",
        ],
      },
      {
        title: "Independent Products for Web, macOS and iOS",
        points: ["Designed and built eight products, including Finlio (finance), Kivo (dictation), Clipy (clipboard) and Tidy (Mac cleaner)."],
      },
    ],
  },
  {
    label: "Education",
    entries: [
      { title: "Hindustan Institute of Technology and Science, Chennai", role: "B.Tech in Computer Science, specialising in AI and Data Science. CGPA 8.26/10", when: "Sep 2022 – May 2026" },
    ],
  },
];

export const skills = [
  { name: "Languages", list: "Python, TypeScript, JavaScript, Rust, Swift, R" },
  { name: "AI and Machine Learning", list: "PyTorch, TensorFlow, scikit-learn, Hugging Face, NumPy, Pandas, NLP, federated learning, regression, classification, clustering" },
  { name: "Frameworks", list: "React, Next.js, React Native, SwiftUI, Node.js, Tailwind CSS" },
  { name: "Cloud and DevOps", list: "Google Cloud (GCP), Vercel, Cloudflare, Docker, Git, CI/CD" },
  { name: "Databases", list: "PostgreSQL, Supabase (Auth, Storage, Realtime)" },
];

export const awards = [
  "Best Paper Award, IEEE International Conference, Singapore, November 2025.",
  "4th place among 1,000+ participants, OpenAI Academy × NxtWave Buildathon, 2025.",
  "Technical Lead, Blue Screen Programming Club. Led the CodeArena hackathon at Innothon 2025, with 1,000+ participants, and organised technical events and workshops.",
];
