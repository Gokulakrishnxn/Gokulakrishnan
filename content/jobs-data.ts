// The 16 largest named occupations in github.com/Gokulakrishnxn/Jobs, india/site/data.json.
// Growth and AI exposure are LLM estimates. Pay starts from an official figure and is then adjusted by an LLM.
export type Job = { name: string; jobs: number; pay: number; growth: number; ai: number; edu: number };
export const EDU = ["Below Secondary", "Secondary", "Higher Secondary", "Diploma/ITI", "Graduate", "Postgraduate or higher"];
export const JOBS: Job[] = [
  { name: "Cultivators", jobs: 121588635, pay: 127478, growth: -4, ai: 1, edu: 0 },
  { name: "Agricultural labourers", jobs: 53662177, pay: 107100, growth: -4, ai: 1, edu: 0 },
  { name: "Sales workers", jobs: 11498525, pay: 140429, growth: 8, ai: 4, edu: 1 },
  { name: "Primary teachers", jobs: 6116908, pay: 472243, growth: 6, ai: 4, edu: 4 },
  { name: "Sales demonstrators", jobs: 5749262, pay: 140429, growth: 8, ai: 3, edu: 2 },
  { name: "Managing directors", jobs: 5138465, pay: 1444565, growth: 12, ai: 4, edu: 5 },
  { name: "Bricklayers", jobs: 4643184, pay: 137700, growth: 12, ai: 1, edu: 0 },
  { name: "Tailors", jobs: 4542375, pay: 111544, growth: 5, ai: 1, edu: 0 },
  { name: "Drivers", jobs: 4218998, pay: 143413, growth: 12, ai: 3, edu: 0 },
  { name: "Building labourers", jobs: 4060333, pay: 122400, growth: 12, ai: 1, edu: 0 },
  { name: "Shop supervisors", jobs: 3833735, pay: 193090, growth: 12, ai: 4, edu: 2 },
  { name: "Clerical staff", jobs: 3051766, pay: 283392, growth: -5, ai: 8, edu: 4 },
  { name: "Dairy", jobs: 2777459, pay: 127478, growth: -5, ai: 1, edu: 0 },
  { name: "Lorry drivers", jobs: 2310019, pay: 209959, growth: 12, ai: 2, edu: 0 },
  { name: "Carpenters", jobs: 2170573, pay: 143413, growth: 12, ai: 2, edu: 0 },
  { name: "Police", jobs: 2001305, pay: 210643, growth: 12, ai: 2, edu: 2 },
];
