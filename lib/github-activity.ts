// Commits per UTC day for a repo over the last `days` days. Public repos work without a token;
// private ones need GITHUB_TOKEN. Cached for an hour.
export async function getRepoCommitDays(repo: string, days = 90): Promise<Record<string, number> | null> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const headers: Record<string, string> = { accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const counts: Record<string, number> = {};
  try {
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(
        `https://api.github.com/repos/${repo}/commits?since=${since}&per_page=100&page=${page}`,
        { headers, next: { revalidate: 3600 } },
      );
      if (!res.ok) return page === 1 ? null : counts;
      const commits = (await res.json()) as { commit: { author?: { date?: string } } }[];
      for (const c of commits) {
        const date = c.commit.author?.date?.slice(0, 10);
        if (date) counts[date] = (counts[date] ?? 0) + 1;
      }
      if (commits.length < 100) break;
    }
  } catch {
    return null;
  }
  return counts;
}
