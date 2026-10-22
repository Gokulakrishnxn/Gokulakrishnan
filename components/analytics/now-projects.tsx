"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Lock } from "lucide-react";
import { StatusBars, toIsoDate, useStatusToday, type StatusDay, type StatusLevel } from "@/components/block/status-bars";
import { ProjectMark } from "@/components/project-mark";
import { nowProjects, type NowProject } from "@/content/now";

type Activity = Record<string, Record<string, number> | null>;

// project status → the status bar's colour and header wording
const CURRENT: Record<NowProject["status"], StatusLevel> = {
  active: "up",
  building: "degraded",
  paused: "down",
};
const CURRENT_WORDS = { up: "Building now", degraded: "In progress", down: "Paused", none: "No data" };
const DAY_WORDS = { up: "Shipped", none: "No commits" };
const DAYS = 90;

function toDays(today: string, commits: Record<string, number>): StatusDay[] {
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: DAYS }, (_, i) => {
    const date = toIsoDate(end - (DAYS - 1 - i) * 86_400_000);
    const count = commits[date] ?? 0;
    return count
      ? { date, status: "up", incidents: [{ title: `${count} commit${count === 1 ? "" : "s"}` }] }
      : { date, status: "none" };
  });
}

export function NowProjects() {
  const today = useStatusToday();
  const [activity, setActivity] = useState<Activity | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/projects-activity")
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: Activity) => !cancelled && setActivity(data))
      .catch(() => !cancelled && setActivity({}));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ol className="divide-y divide-border">
      {nowProjects.map((project) => (
        <li key={project.slug} className="py-6 first:pt-1 last:pb-1">
          <ProjectRow project={project} today={today} activity={activity} />
        </li>
      ))}
    </ol>
  );
}

function ProjectRow({
  project,
  today,
  activity,
}: {
  project: NowProject;
  today: string | null;
  activity: Activity | null;
}) {
  const reduced = useReducedMotion();
  const commits = activity?.[project.slug] ?? null;
  const days = today && commits ? toDays(today, commits) : [];
  const activeDays = days.filter((d) => d.status === "up").length;
  const total = commits ? Object.values(commits).reduce((sum, n) => sum + n, 0) : 0;

  return (
    <div>
      <div className="flex items-start gap-3">
        <ProjectMark slug={project.slug} className="mt-0.5 size-8" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm font-medium">{project.name}</p>
            {project.progress !== null ? (
              <span className="font-mono text-sm tabular-nums">
                <NumberFlow value={project.progress / 100} format={{ style: "percent" }} animated={!reduced} />
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">In progress</span>
            )}
          </div>
          <p className="text-[0.8125rem] text-muted-foreground">{project.note}</p>
        </div>
      </div>

      {/* progress toward launch */}
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`${project.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={project.progress ?? undefined}
      >
        {project.progress !== null ? (
          <motion.div
            className="h-full rounded-full bg-[#1d9bf0]"
            initial={reduced ? false : { width: 0 }}
            whileInView={{ width: `${project.progress}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          />
        ) : (
          // unknown progress: a soft moving shimmer instead of a made-up number
          <div className="progress-indeterminate h-full w-1/3 rounded-full bg-[#1d9bf0]/70" />
        )}
      </div>

      <div className="mt-5">
        {!project.repo || (activity && commits === null) ? (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3" aria-hidden />
            {project.repo ? "Couldn't load commits for this repo." : "The repo is private, so daily commits aren't shown."}
          </p>
        ) : (
          <StatusBars
            days={days}
            label={`Commits · ${project.repo}`}
            current={CURRENT[project.status]}
            currentWords={CURRENT_WORDS}
            words={DAY_WORDS}
            showPercent={false}
            loading={!activity || !today}
            summary={`${activeDays} active day${activeDays === 1 ? "" : "s"} · ${total} commit${total === 1 ? "" : "s"}`}
          />
        )}
      </div>
    </div>
  );
}
