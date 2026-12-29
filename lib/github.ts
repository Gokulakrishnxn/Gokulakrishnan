import snapshot from "@/content/github-snapshot.json";
import { site } from "./site";

export type Day = { date: string; level: number; count: number };

/** Reads the public contribution calendar once a day. Falls back to the saved copy if GitHub is unreachable. */
export async function contributions(): Promise<{ days: Day[]; total: number }> {
  let days = snapshot as Day[];
  try {
    const res = await fetch(`https://github.com/users/${site.github}/contributions`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const parsed = parse(await res.text());
      if (parsed.length > 300) days = parsed;
    }
  } catch {}
  return { days, total: days.reduce((n, d) => n + d.count, 0) };
}

export function parse(html: string): Day[] {
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)</g)) {
    counts.set(id, parseInt(text.replace(/,/g, ""), 10) || 0);
  }
  const days: Day[] = [];
  for (const [cell] of html.matchAll(/<td[^>]*data-date="[^>]*>/g)) {
    const at = (name: string) => cell.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? "";
    days.push({ date: at("data-date"), level: Number(at("data-level")), count: counts.get(at(" id").trim()) ?? 0 });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}
