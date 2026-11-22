import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Download, ChevronRight } from "lucide-react";
import { alternates } from "@/lib/seo";
import styles from "./clipy.module.css";
import { ClipyStage } from "./stage";
import { InstallCommand } from "./install";

const path = "/projects/clipy";
const description =
  "A native macOS clipboard manager. Text, images and links in their own tabs, smart actions that work offline, and paste that keeps every format.";

export const metadata: Metadata = {
  title: "Clipy",
  description,
  alternates: alternates(path),
  openGraph: { title: "Clipy", description, url: path, type: "article" },
};

const RELEASES = "https://github.com/Gokulakrishnxn/Clipy/releases/latest";
const REPO = "https://github.com/Gokulakrishnxn/Clipy";

const features = [
  { title: "Sorted by kind", body: "All, Text, Images, Links and Files each get a tab with a live count. Tab and ⇧Tab move between them." },
  { title: "Smart, and offline", body: "Simple rules spot links, tokens, JSON, maths, colours, paths and secrets, then offer one-key actions with ⌃1 to ⌃9. No AI, no network, no API key." },
  { title: "Pastes what you copied", body: "Every pasteboard format is kept byte for byte, so rich text, tables and Markdown come back intact. ⌥⏎ pastes plain text." },
  { title: "Select, delete, clear", body: "⌘-click, ⇧-click or ⌘A to pick several clips, then delete or pin them together. Clear keeps pinned items unless you say otherwise." },
  { title: "A clip that answers", body: "The menu-bar icon is the logo’s paperclip. It gives a small bounce every time you copy or paste, and stays still with Reduce Motion." },
  { title: "Private by default", body: "Password-manager copies are never recorded, any app can be ignored, and nothing leaves your Mac. History lives in a Rust engine built not to corrupt." },
];

const actions: [string, string, string][] = [
  ["github.com/owner/repo", "Repo", "git clone, Markdown link"],
  ["…?utm_source=share", "Tracked", "Clean link"],
  ["…?token=…", "Token", "Copy without token"],
  ['{"status": "ok"}', "JSON", "Pretty or minify"],
  ["12*7 + (3-1)^2", "= 88", "Copy result"],
  ["rm -rf ~/.cache", "Deletes files", "A warning before you paste"],
  ["sk-…, ghp_…", "Secret", "Forget it"],
];

export default function ClipyPage() {
  return (
    <article className={styles.page}>
      <Link className="link text-xs text-muted-foreground" href="/#building">← Building</Link>

      <header className={styles.hero}>
        <Image className={styles.icon} src="/clipy/icon.svg" width={76} height={76} alt="" priority unoptimized />
        <h1>Clipy</h1>
        <p>Your clipboard, sorted. Text, images and links in their own tabs, with smart actions that never leave your Mac.</p>
        <div className={styles.actions}>
          <a className={styles.get} href={RELEASES}><Download size={15} aria-hidden />Download for Mac</a>
          <a className={styles.more} href={REPO}>GitHub <ChevronRight size={14} aria-hidden /></a>
        </div>
        <p className={styles.req}>Free and open source · macOS 14 Sonoma or later · Apple Silicon and Intel</p>
      </header>

      <ClipyStage />

      <section className={styles.install} id="install">
        <h2>Install with Homebrew</h2>
        <InstallCommand />
        <p>
          Use the full name: Homebrew’s own catalogue has an older, unrelated app called Clipy. Press ⇧⌘V to open it, and allow
          Accessibility access when asked so it can paste for you.
        </p>
      </section>

      <section className={styles.features}>
        {features.map((f) => (
          <div key={f.title}>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 border-t border-border pt-6">
        <h2 className="text-xl font-medium tracking-tight">What it notices</h2>
        <p className="mt-2 text-muted-foreground">A few of the clips Clipy recognises, and what it offers for each.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>You copy</th><th>Label</th><th>Action</th></tr></thead>
            <tbody>
              {actions.map(([copy, label, act]) => (
                <tr key={copy}><td><code>{copy}</code></td><td><span className={styles.badge}>{label}</span></td><td>{act}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 border-t border-border pt-6">
        <h2 className="text-xl font-medium tracking-tight">Why I built it</h2>
        <p className="mt-3">
          My clipboard history was one long list where a screenshot, a repo link and a half-written note all looked the same. I wanted
          to find things by what they are, and to fix the small things I always do by hand: stripping tracking from a link, tidying JSON,
          checking a sum before I paste it.
        </p>
        <p className="mt-3">
          Clipy is built on <a className="link" href="https://github.com/kkrishnan90/Clipper4Mac">Clipper4Mac</a>, which pairs an AppKit
          and SwiftUI shell with a Rust storage engine. I added the tabs, the offline assistant, multi-select and the clip logo.
        </p>
      </section>
    </article>
  );
}
