import type { ComponentType, ReactNode } from "react";
import { Code, Mark, Noted, Parts, Section } from "@/components/prose";
import { ClipyDemo } from "@/components/demos/clipy";
import { FinlioDemo } from "@/components/demos/finlio";
import { HavenDemo } from "@/components/demos/haven";
import { JobsDemo } from "@/components/demos/jobs";
import { KivoDemo } from "@/components/demos/kivo";
import { TidyDemo } from "@/components/demos/tidy";
import { VisorDemo } from "@/components/demos/visor";
import { WalkieDemo } from "@/components/demos/walkie";
import type { Platform } from "@/components/platforms";

export type Project = {
  slug: string;
  /** The app icon, square and trimmed to its edge, in /public/logos. */
  logo: string;
  name: string;
  line: string;
  /** Where it runs. The symbols are in components/platforms.tsx. */
  platforms: Platform[];
  date: string;
  isNew?: boolean;
  intro: ReactNode;
  Demo: ComponentType;
  body: ReactNode;
};

export const projects: Project[] = [
  {
    slug: "finlio",
    logo: "/logos/finlio.png",
    name: "Finlio",
    line: "tells you why your money moved",
    platforms: ["Web"],
    date: "2026-08-05",
    intro: <p>Finlio puts everything you own and owe on one page, then writes you a short note before the market opens. It is made for India, where savings sit in a bank, SIPs in an app, and EPF in a portal you visit twice a year.</p>,
    Demo: FinlioDemo,
    body: (
      <>
        <Noted note="hence, Finlio">I kept opening five apps to answer one question: what do I actually have? The numbers were never missing. They were just never in the same room.</Noted>
        <Section title="Getting started">
          <p>It is in early access at <a href="https://www.finlio.app/">finlio.app</a>. The web comes first, because a full picture of your money needs the space. Phones come when the thing on the desk is already good.</p>
        </Section>
        <Section title="What's in it">
          <Parts items={[
            ["One balance sheet", "Stocks, bank balances, fixed deposits, EPF, PPF, NPS, gold, property and loans. Counted in lakhs and crores, across the April to March year."],
            ["The brief", "A note each morning, in regular English, on why the things you already own might move today."],
            ["Questions", "Ask about your own money in English, Hindi, Tamil, Telugu, Kannada or Marathi."],
          ]} />
        </Section>
        <Section title="What it won't do">
          <p><Mark>Finlio never tells you what to buy, sell or hold.</Mark> Ask whether you should sell something and it declines, then shows you your own figures. Two separate checks hold that line: one in the instructions the model gets, and one that reads every sentence before you do.</p>
          <p>I spend more time deciding what to leave out than what to add. Another screen is easy. Keeping it to one thought is the harder half.</p>
        </Section>
        <Section title="How it's built">
          <p>One Next.js app holds the pages and the API. It runs on Cloud Run in Mumbai, close to the people it is for. Gemini does the writing, and Firestore keeps the data.</p>
          <p>The longer story is in <a href="/writing/finlio">the post I wrote when it went live</a>.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "kivo",
    logo: "/logos/kivo.svg",
    name: "Kivo",
    line: "dictation that stays on your machine",
    platforms: ["macOS", "iOS"],
    date: "2026-08-26",
    intro: <p>Hold a key, speak, and clean punctuated text appears at your cursor. Kivo works in any app that takes text, and your voice never leaves the machine.</p>,
    Demo: KivoDemo,
    body: (
      <>
        <p>I speak at about 150 words a minute and type at 50. Dictation should have replaced the keyboard years ago, but the output needs editing and the accurate options stream your microphone to a server.</p>
        <Section title="Getting started">
          <p>The Mac app lives at <a href="https://www.trykivo.space/">trykivo.space</a>. The iPhone version is being built in the open <a href="https://github.com/Gokulakrishnxn/Kivo-ios">on GitHub</a>.</p>
        </Section>
        <Section title="What's in it">
          <Parts items={[
            ["On the Mac", "A small Rust and Tauri app that stays out of the way until you hold the key."],
            ["On the iPhone", "A keyboard you can use in any app, with the Dynamic Island showing when it listens. Native SwiftUI, iOS 18 and later."],
            ["Six modes", "Standard, Message, Email, Notes, Code, and Raw for when you want every um."],
            ["Meeting notes", "Longer recordings with timestamps, a summary, decisions and action items. Export to Markdown."],
          ]} />
        </Section>
        <Section title="Where your voice goes">
          <Noted note="then it's gone"><Mark>On the iPhone, audio stays in memory while you talk and is thrown away once it becomes text.</Mark> It is never written to disk. The text history deletes itself after thirty days.</Noted>
          <p>If you turn on sync, your devices talk to each other over your own Wi-Fi, paired with a six-digit code. There is no account and no relay in the middle.</p>
        </Section>
        <Section title="Cleaning up speech">
          <p>People don&apos;t speak in sentences. They start, stop, and change Thursday to Friday halfway through. Kivo removes the fillers, collapses the stutters, and keeps the correction instead of the mistake.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "tidy",
    logo: "/logos/tidy.png",
    name: "Tidy",
    line: "a Mac cleaner you can read",
    platforms: ["macOS"],
    date: "2026-12-06",
    isNew: true,
    intro: <p>Tidy finds caches, large files, duplicates and app leftovers on your Mac, and clears them out safely. It is free, native and open source.</p>,
    Demo: TidyDemo,
    body: (
      <>
        <p>Cleaner apps either cost a subscription or ask you to trust a black box with your files. I wanted one I could read.</p>
        <Section title="Getting started">
          <p>Download it from <a href="https://github.com/Gokulakrishnxn/Tidy/releases/latest">the latest release</a>, or build it yourself:</p>
          <Code>{"git clone https://github.com/Gokulakrishnxn/Tidy.git\ncd Tidy\n./scripts/build-release.sh"}</Code>
          <Noted note="only the first time">It needs macOS 14 or later. The app isn&apos;t notarized, because that takes a paid Apple account, so the first time you have to right-click it and choose Open.</Noted>
        </Section>
        <Section title="What's in it">
          <Parts items={[
            ["Smart Scan", "One click checks for junk, measures the Trash and shows system health."],
            ["System Junk", "Caches, logs, crash reports, Xcode DerivedData, and what Homebrew, npm, pip, Yarn, CocoaPods and Gradle leave behind."],
            ["Large & Old Files", "The big things in your home folder, with a filter for what you haven't opened in a year."],
            ["Duplicates", "Compared by size first, then by SHA-256. It always keeps at least one copy."],
            ["Uninstaller", "Removes an app together with its files in your Library."],
            ["Startup Items", "What runs at login, and a way to stop your own."],
            ["Performance", "CPU, memory and disk, with two minutes of history and a small monitor in the menu bar."],
          ]} />
        </Section>
        <Section title="Being careful">
          <p><Mark>Nothing is removed until you have looked at it.</Mark> Cleaned files go to the Trash, so a mistake costs you one click. Large files and duplicates start unselected, because those are usually yours.</p>
          <p>You can switch to permanent deletion in Settings. Apps you uninstall go to the Trash either way.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "clipy",
    logo: "/logos/clipy.svg",
    name: "Clipy",
    line: "a clipboard that sorts itself",
    platforms: ["macOS"],
    date: "2026-11-20",
    intro: <p>Clipy keeps your clipboard history and sorts it by what things are. Text, images, links and files each get a tab, and small fixes are one key away.</p>,
    Demo: ClipyDemo,
    body: (
      <>
        <p>My clipboard history was one long list where a screenshot, a repo link and a half-written note all looked the same. I wanted to find things by what they are, and to fix the small things I always do by hand.</p>
        <Section title="Getting started">
          <Code>brew install --cask gokulakrishnxn/clipy/clipy</Code>
          <Noted note="there's an older Clipy">Use the full name. Homebrew&apos;s own catalogue has an unrelated app called Clipy. Then press ⇧⌘V, and allow Accessibility access when it asks, so it can paste for you.</Noted>
        </Section>
        <Section title="What it notices">
          <Parts items={[
            ["A repo link", "Offers the git clone command, or a Markdown link."],
            ["A tracked link", "Strips the tracking and leaves the address."],
            ["JSON", "Pretty or minified, your pick."],
            ["A sum", "12*7 + (3-1)^2 comes back as 88."],
            ["A command that deletes", "Warns you before you paste it."],
            ["A secret", "Spots API keys and tokens, and offers to forget them."],
          ]} />
        </Section>
        <Section title="No AI in it">
          <p><Mark>All of that is plain rules.</Mark> There is no model, no network and no API key, so it answers at once and works on a plane. Copies from password managers are never recorded, and you can tell it to ignore any app.</p>
        </Section>
        <Section title="Where it came from">
          <p>Clipy is built on Clipper4Mac, which pairs a SwiftUI shell with a storage engine in Rust. I added the tabs, the offline assistant, multi-select and the paperclip. The code is <a href="https://github.com/Gokulakrishnxn/Clipy">on GitHub</a>.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "visor",
    logo: "/logos/visor.svg",
    name: "V.I.S.O.R.",
    line: "x-ray vision for coding agents",
    platforms: ["macOS", "CLI"],
    date: "2026-11-19",
    intro: <p>V.I.S.O.R. shows you what a coding agent is doing while it does it. You can watch each step, stop a risky one before it runs, and see what the whole thing cost.</p>,
    Demo: VisorDemo,
    body: (
      <>
        <p>The letters stand for Verified Inspection, Spans, Overrides and Runtime. It drives the Claude Agent SDK on your own machine, as a Mac app or from the terminal.</p>
        <Section title="Getting started">
          <Code>{"git clone https://github.com/Gokulakrishnxn/visor-devtools.git\ncd visor-devtools\npnpm install && pnpm dev"}</Code>
          <Noted note="free until you say so">Open the link it prints. A mock session starts by itself, with no API key and no spend. Real runs are something you switch on.</Noted>
        </Section>
        <Section title="What's in it">
          <Parts items={[
            ["Inspection", "Thinking as it happens, a short list of steps, readable diffs, and what is filling up the context."],
            ["Spans", "Every prompt as a tree of timed steps, including subagents, with a waterfall you can replay."],
            ["Overrides", "Freeze a tool call, then approve it, edit it, or refuse it and say why."],
            ["Budgets", "A hard cap for the session and one for each turn. At zero, it refuses to run."],
            ["Search", "One box across every saved session."],
          ]} />
        </Section>
        <Section title="Stopping a bad command">
          <p><Mark>Every tool call passes through V.I.S.O.R. before it runs.</Mark> Secrets are blocked. Destructive commands wait for you. When you refuse one, your note goes back to the agent, so it can try something else.</p>
          <p>Each decision is written to an audit log with the original call, the final one, and what you said.</p>
        </Section>
        <Section title="Counting the money">
          <p>Costs are kept as whole millionths of a dollar, so rounding never eats anything. At the end of a run the total is checked against the SDK&apos;s own number, and any difference is shown as an adjustment.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "haven",
    logo: "/logos/haven.png",
    name: "Haven",
    line: "call an agent from any app",
    platforms: ["macOS"],
    date: "2026-10-24",
    intro: <p>Press ⌥Space in any app and Haven opens with what you were looking at already attached. Say what you want, press return, and go back to work.</p>,
    Demo: HavenDemo,
    body: (
      <>
        <p>Chat apps make you carry context to the agent: copy, switch windows, paste, explain. Haven brings the agent to the work, then gets out of the way.</p>
        <Section title="Getting started">
          <Code>{"git clone https://github.com/Gokulakrishnxn/Haven.git\ncd Haven\nswift run"}</Code>
          <p>You need macOS 13 or later and one agent already installed. Haven has no model of its own. It uses the agents on your Mac and the subscription you already pay for.</p>
        </Section>
        <Section title="What's in it">
          <Parts items={[
            ["Composer", "One box, one menu for the agent and model, and a chip showing what it picked up from the app in front."],
            ["Notch", "Tasks run in the background and report from the notch. Open it to read along."],
            ["Annotate", "⌥⇧Space, then point at things on screen and leave numbered notes for the agent."],
            ["Mac control", "An agent can read the screen, click and type, once you let it."],
            ["Saved logins", "Touch ID before every fill. The agent asks for a sign-in and never sees the password."],
          ]} />
        </Section>
        <Section title="Where it stands">
          <Noted note="early days">Haven is an early build. Claude works end to end. Cursor, Codex and Grok are wired in, but I haven&apos;t verified them yet, and the app isn&apos;t notarized.</Noted>
          <p>The <a href="https://github.com/Gokulakrishnxn/Haven">README</a> lists every feature with what has been tested and what hasn&apos;t.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "walkie",
    logo: "/logos/walkie.svg",
    name: "Walkie",
    line: "push-to-talk for family and friends",
    platforms: ["iOS"],
    date: "2026-12-03",
    intro: <p>Hold one button, talk, let go. The people on your channel hear you right away, like a walkie-talkie that works anywhere your phone has a signal.</p>,
    Demo: WalkieDemo,
    body: (
      <>
        <Noted note="just for fun">I built Walkie to find out how good I am at iOS design and Swift. One gesture seemed like the right size for a test.</Noted>
        <Section title="Getting started">
          <p>There is <a href="https://walkie-wheat.vercel.app/">a small site for it</a>, and the code is <a href="https://github.com/Gokulakrishnxn/walkie">on GitHub</a>. Run it in Xcode without any keys and it starts in demo mode, with sample friends on every screen.</p>
        </Section>
        <Section title="Rules I kept">
          <Parts items={[
            ["One gesture", "Hold to talk, release to stop. There is no typing and no send button."],
            ["One person at a time", "While someone is talking, your button goes grey. A real radio works this way too."],
            ["Friends only", "You can only reach people who added you back. The database enforces that as well as the app."],
            ["Your contacts stay yours", "The picker hands over only the people you tap. Walkie never reads the address book."],
          ]} />
        </Section>
        <Section title="Where it stands">
          <p>The iOS design is finished and runs in demo mode. The database is ready. Connecting the two is the part that&apos;s left.</p>
        </Section>
      </>
    ),
  },
  {
    slug: "jobs",
    logo: "/logos/jobs.svg",
    name: "Jobs",
    line: "India's labour market on one screen",
    platforms: ["Open data"],
    date: "2026-09-11",
    intro: <p>Jobs draws every occupation in India as a tile, sized by how many people do it. There are 367 of them, covering about 362 million workers, and you can colour them by pay, growth, education or AI exposure.</p>,
    Demo: JobsDemo,
    body: (
      <>
        <p>The US has one handbook that puts pay, growth and education side by side for every job. India has none. So I pulled the closest official source for each layer into one view.</p>
        <Section title="Getting started">
          <Code>{"git clone https://github.com/Gokulakrishnxn/Jobs.git\ncd Jobs && uv sync\ncd india/site && python -m http.server 8001"}</Code>
          <p>Then open localhost:8001. The data is already in the repo. Rebuilding it needs a Gemini key.</p>
        </Section>
        <Section title="Where the numbers come from">
          <Parts items={[
            ["What jobs are called", "NCO-2015, the government's list of occupations."],
            ["Who does them", "Census 2011, rescaled to the 2023-24 workforce."],
            ["What they earn", "The 2023-24 labour force survey sets the level. A model adjusts it for each occupation."],
            ["Growth and AI exposure", "Estimated by a model. India publishes no official figure for either."],
          ]} />
        </Section>
        <Section title="Being honest about it">
          <Noted note="please don't cite it"><Mark>It is a way to look at a large, messy dataset, and it isn&apos;t a labour market report.</Mark> The site marks which layers are sourced and which are estimated. Occupations without a good census match sit in one grey tile, so the total still adds up.</Noted>
        </Section>
        <Section title="Where it came from">
          <p>It is adapted from Andrej Karpathy&apos;s US Job Market Visualizer. The code and data are <a href="https://github.com/Gokulakrishnxn/Jobs">on GitHub</a>.</p>
        </Section>
      </>
    ),
  },
];
