export const site = {
  name: "Gokulakrishnan",
  handle: "Gokulakrishnxn",
  // the bare domain redirects here, so canonicals and the sitemap must use www
  url: "https://www.gokulakrishnan.dev",
  description:
    "AI Engineer at Bnry Labs and founder of Quarix. I build AI products, websites and apps, and write about how they work.",
  updated: "2026-11-09",
  umamiWebsiteId: "90d05143-b121-486d-a017-803b94af9945",
  // page view counts start from this day; move it forward to reset them to 0
  viewsSince: "2026-10-23",
  location: { city: "Pondicherry", country: "India", timeZone: "Asia/Kolkata" },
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

// "22 Oct 2026", for the blog list
export function formatShortDate(date: string) {
  const [y, m, d] = date.split("-");
  const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[Number(m) - 1];
  return `${d} ${month} ${y}`;
}

export function formatDayMonth(date: string) {
  const [, m, d] = date.split("-");
  return `${d}/${m}`;
}
