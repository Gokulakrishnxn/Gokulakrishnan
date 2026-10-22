import { nowProjects } from "@/content/now";
import { getRepoCommitDays } from "@/lib/github-activity";

export async function GET() {
  const entries = await Promise.all(
    nowProjects.map(async (project) => [
      project.slug,
      project.repo ? await getRepoCommitDays(project.repo) : null,
    ]),
  );
  return Response.json(Object.fromEntries(entries));
}
