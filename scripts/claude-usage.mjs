#!/usr/bin/env node
// Counts Claude Code usage per day from the local session logs in ~/.claude/projects
// and merges it into content/claude-usage.json for the footer heatmap.
//
// Claude Code deletes logs after ~30 days, so this merges instead of overwriting:
// run it every few weeks (`npm run claude-usage`) and the history keeps growing.
// Only daily totals are written; no prompts, project names or file paths leave this machine.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const LOGS = join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "projects");
const OUT = new URL("../content/claude-usage.json", import.meta.url);

function* jsonlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* jsonlFiles(path);
    else if (name.endsWith(".jsonl")) yield path;
  }
}

// local calendar day, so a late-night session counts on the day you worked it
const dayOf = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

if (!existsSync(LOGS)) {
  console.error(`No Claude Code logs found at ${LOGS}`);
  process.exit(1);
}

const seen = new Set();
const days = new Map();
for (const file of jsonlFiles(LOGS)) {
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line.includes('"assistant"')) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const usage = entry.message?.usage;
    if (entry.type !== "assistant" || !usage || !entry.timestamp) continue;
    // a streamed reply is logged once per content block; count each request once
    const key = `${entry.message.id}:${entry.requestId}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const date = dayOf(entry.timestamp);
    const day = days.get(date) ?? { tokens: 0, requests: 0, sessions: new Set() };
    day.tokens += usage.output_tokens ?? 0;
    day.requests += 1;
    if (entry.sessionId) day.sessions.add(entry.sessionId);
    days.set(date, day);
  }
}

const existing = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : { days: [] };
const merged = new Map(existing.days.map((d) => [d.date, d]));
for (const [date, d] of days) {
  merged.set(date, { date, tokens: d.tokens, requests: d.requests, sessions: d.sessions.size });
}

const sorted = [...merged.values()].sort((a, b) => a.date.localeCompare(b.date));
writeFileSync(
  OUT,
  JSON.stringify({ updated: dayOf(Date.now()), days: sorted }, null, 2) + "\n",
);
console.log(`Wrote ${sorted.length} days (${days.size} from current logs) to content/claude-usage.json`);
