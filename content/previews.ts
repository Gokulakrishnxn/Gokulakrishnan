import { projects } from "@/content/projects";

/* The cards that appear when you hover a link in About. The pictures come from `pnpm previews`. */

export type Preview = { title: string; line: string; image?: string; dark?: string; paper?: string };

const project = (slug: string): Preview => {
  const p = projects.find((x) => x.slug === slug)!;
  return { title: p.name, line: p.line[0].toUpperCase() + p.line.slice(1), image: `/previews/${slug}.webp` };
};

export const previews: Record<string, Preview> = {
  bnry: { title: "The Binary Holdings", line: "thebinaryholdings.com", image: "/previews/bnry.webp" },
  quarix: { title: "Quarix", line: "quarix.one", image: "/previews/quarix.webp" },
  kivo: project("kivo"),
  clipy: project("clipy"),
  tidy: project("tidy"),
  drones: { title: "Drone swarms", line: "IEEE conference, Singapore, Nov 2025", paper: "Privacy-Preserving Federated Learning Framework for Decentralized Drone Swarm Exploration" },
  "dog-eared": { title: "Dog-eared", line: "The pages I folded", image: "/previews/dog-eared.webp", dark: "/previews/dog-eared-dark.webp" },
};
