export const site = {
  name: "Gokulakrishnan",
  url: "https://www.gokulakrishnan.dev",
  description: "AI engineer at Bnry Labs, with a small studio called Quarix. I work on the part between the question and the answer.",
  github: "Gokulakrishnxn",
  /** "Email" on the home page and the bunny open a new message to this address, in whichever mail app people use. */
  contact: "mailto:gokulakrishnanai96@gmail.com",
  /** The round picture beside the name: the full photo, in /public. */
  photo: "/gokul.jpg",
  /** The Resume button: the page, and the PDF behind the small icon. */
  resume: "/resume",
  resumePdf: "/resume.pdf",
  /** This site's ID in Umami. It is public: every page sends it along with the visit. */
  umami: "90d05143-b121-486d-a017-803b94af9945",
};

/** Today in India, wherever the server or the visitor is. */
/** When this version of the site was built. */
export const builtAt = process.env.BUILT_AT!;

export const dayMonth = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date(iso));

export const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso)).replace(/ (\d{4})$/, ", $1");

export const monthYear = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
