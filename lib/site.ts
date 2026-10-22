export const site = {
  name: "Gokulakrishnan",
  handle: "Gokulakrishnxn",
  url: "https://gokulakrishnan.dev",
  description:
    "AI Engineer at Bnry Labs and founder of Quarix. I build AI products, websites and apps, and write about how they work.",
  updated: "2026-10-22",
  email: "Gokulakrishnxn@gmail.com",
  umamiWebsiteId: "ca7e61b1-8b57-484a-b743-8c50ce1aa611",
  location: { city: "Cuddalore", country: "India", timeZone: "Asia/Kolkata" },
  links: {
    github: "https://github.com/Gokulakrishnxn",
    x: "https://x.com/Gokulakrishnxn",
    linkedin: "https://linkedin.com/in/gokulakrishnxn/",
    quarix: "https://www.quarix.one",
    finlio: "https://www.finlio.app",
  },
} as const;

export function formatLongDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDayMonth(date: string) {
  const [, m, d] = date.split("-");
  return `${d}/${m}`;
}
