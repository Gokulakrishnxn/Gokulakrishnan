import { site } from "@/lib/site";

/* Everything the footer bunny knows. The first line whose pattern matches the question wins, so keep names above general words. */

export type Answer = { text: string; href?: string; link?: string };
type Fact = [asks: RegExp, answer: Answer | (() => Answer)];

export const STARTERS = ["How can I work with him?", "What is he building?", "Where does he work?", "What does he write about?", "Are you real?"];

const timeInIndia = () => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()).toLowerCase();

const FACTS: Fact[] = [
  [/resum[eé]|résum|\bcv\b/i, { text: "It's one page. You can read it here, or take the PDF with you.", href: "/resume", link: "Read his resume" }],
  [/finlio/i, { text: "Finlio puts everything you own and owe on one page, then writes you a short note before the market opens. It never tells you what to buy or sell.", href: "/finlio", link: "See Finlio" }],
  [/kivo/i, { text: "Hold a key, speak, and clean text appears at your cursor. Your voice never leaves the machine.", href: "/kivo", link: "See Kivo" }],
  [/tidy/i, { text: "Tidy is a free, open source Mac cleaner. Cleaned files go to the Trash, so you can put them back.", href: "/tidy", link: "See Tidy" }],
  [/clipp?y/i, { text: "Clipy keeps your clipboard history and sorts it by what things are. It has no AI in it, only plain rules.", href: "/clipy", link: "See Clipy" }],
  [/visor|v\.i\.s/i, { text: "V.I.S.O.R. shows what a coding agent is doing while it does it. You can stop a risky step before it runs.", href: "/visor", link: "See V.I.S.O.R." }],
  [/haven/i, { text: "Press ⌥Space in any app and Haven opens with what you were looking at already attached. It is an early build.", href: "/haven", link: "See Haven" }],
  [/walkie/i, { text: "Walkie is push-to-talk for family and friends. You hold one button, talk and let go. He built it to test his Swift.", href: "/walkie", link: "Hold the button" }],
  [/treemap|labou?r market|census|occupation|\bjobs\b(?!.*\b(had|have|done|before)\b)/i, { text: "Jobs draws 367 occupations in India as tiles, sized by how many people do them.", href: "/jobs", link: "See Jobs" }],
  [/knowledge|resources?\b|you\s?tube|channels?\b|\blinks\b|ui components?/i, { text: "He keeps the links he learns from in one place: courses, YouTube channels, papers and UI components.", href: "/knowledge", link: "Open the knowledge base" }],
  [/quarix|studio|agency|client/i, { text: "Quarix is his studio. It designs and builds websites, agents and mobile apps. The first client was a local café, and there have been more than fifty since.", href: "https://www.quarix.one/", link: "Visit Quarix" }],
  [/dog.?ear|\bread(s|ing)\b|he read|\bbooks?\b|passage|essay/i, { text: "That's Dog-eared, his reading room. He folds the corner of a page when he wants to find it again. You can fold them too.", href: "/dog-eared", link: "Open Dog-eared" }],

  [/(work|build|collab\w*|talk|speak|project) (with|to|for) (him|gokul|me|us)|hir(e|ing)|freelanc|contact|reach|e-?mail|availab|charge|price|cost|\brates?\b/i, { text: "He takes on a few projects a year. Send him an email. He usually replies within a day or two.", href: site.contact, link: "Email him" }],
  [/are you|who.*\byou\b|your name|bunny|rabbit|\bpet\b|\b(ai|bot|gpt|claude|gemini)\b.*\byou\b/i, { text: "I'm a bunny made of text characters. I drink coffee, listen to music and look after the footer. I'm not an AI. I only know what's written on this site." }],
  [/paper|research|publi(sh|cation)|ieee|drone|award|routing/i, { text: "He has two IEEE papers. One picks the right model for each question. The other lets drones learn together without sharing what they saw, and it won Best Paper.", href: "https://github.com/Gokulakrishnxn/Decentralized-FL-Drones", link: "See the drones" }],
  [/writ|blog|post|article/i, { text: "Mostly about how he makes things. Start with The 37 Mystery, about why almost everyone picks the same number.", href: "/writing/the-37-mystery", link: "Read it" }],
  [/design|font|benji|this (site|page|website)|portfolio/i, { text: "He had benji.org open the whole time. One narrow column, short lines, and me.", href: "/writing/designing-this-portfolio", link: "How he designs" }],
  [/stack|tech|language|tool|framework|rust|python|swift|react|typescript/i, { text: "Rust, Python, TypeScript and Swift. React and Next.js for the web, SwiftUI for Apple things.", href: "https://github.com/Gokulakrishnxn", link: "His GitHub" }],
  [/stud(y|ied|ies)|college|universit|degree|school|educat/i, { text: "Computer science, with AI and data science, at Hindustan Institute of Technology and Science. 2022 to 2026." }],
  [/where.*(live|from|based|located|\bis he\b)|time|india|tamil|city|country/i, () => ({ text: `He lives in Tamil Nadu, India. It's ${timeInIndia()} there now.` })],
  [/build|project|making|\bapps?\b|made|\bship/i, { text: "Eight things: Finlio, Kivo, Tidy, Clipy, V.I.S.O.R., Haven, Walkie and Jobs. Ask me about any of them." }],
  [/work|\bjobs?\b|bnry|company|role|experience|career/i, { text: "At Bnry Labs, as an AI engineer. He looks after retrieval and grounding, which is how an answer stays tied to its evidence.", href: "https://thebinaryholdings.com/", link: "Visit Bnry Labs" }],
  [/twitter|\bx\b|linkedin|github|social|follow/i, { text: "He is @Gokulakrishnxn on X and GitHub.", href: "https://x.com/Gokulakrishnxn", link: "Follow him on X" }],
  [/who|about|gokul|\bhim\b/i, { text: "Gokul is an AI engineer in Tamil Nadu, India. He works at Bnry Labs, runs a small studio called Quarix, and builds his own apps." }],

  [/money|finance|invest|stock/i, { text: "You may want Finlio. It tells you why your money moved.", href: "/finlio", link: "See Finlio" }],
  [/voice|dictat|speech/i, { text: "You may want Kivo. It's dictation that stays on your machine.", href: "/kivo", link: "See Kivo" }],
  [/^(hi|hey|hello|yo|hola|vanakkam|namaste)\b/i, { text: "Hi! Ask me about Gokul, or pick one of these." }],
  [/thank|thanks|cool|nice|great|love/i, { text: "*wiggles ears*" }],
  [/bye|good ?night|see you/i, { text: "Bye! I'll be down here." }],
];

const UNKNOWN: Answer = { text: "I don't know that one. I'm a small bunny and I only know what's on this site. Try one of these." };

export function answer(question: string): Answer {
  const hit = FACTS.find(([asks]) => asks.test(question));
  if (!hit) return UNKNOWN;
  return typeof hit[1] === "function" ? hit[1]() : hit[1];
}
