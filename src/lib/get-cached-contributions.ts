import { unstable_cache } from "next/cache";
import { graphStartDate, todayInColombo } from "@/lib/contribution-window";

export type Activity = {
  date: string;
  count: number;
  level: number;
};

type GitHubContributionsResponse = {
  contributions: Activity[];
};

const GITHUB_USERNAME = "Thirana";

// `end` is part of the cache key, so a new day never gets yesterday's entry.
const getContributionsUntil = unstable_cache(
  async (username: string, end: string) => {
    const res = await fetch(
      `${process.env.GITHUB_CONTRIBUTIONS_API_URL ?? "https://github-contributions-api.jogruber.de"}/v4/${username}?y=last`,
      { signal: AbortSignal.timeout(10_000) },
    );
    if (!res.ok) {
      throw new Error(`GitHub contributions request failed: ${res.status}`);
    }
    const data = (await res.json()) as GitHubContributionsResponse;
    const start = graphStartDate(end);

    const contributions = data.contributions.filter(
      (a) => a.date >= start && a.date <= end,
    );

    // Pad both edges so the grid always spans the full window.
    if (!contributions.some((a) => a.date === start)) {
      contributions.unshift({ date: start, count: 0, level: 0 });
    }
    if (!contributions.some((a) => a.date === end)) {
      contributions.push({ date: end, count: 0, level: 0 });
    }

    return contributions;
  },
  ["github-contributions-v4"],
  { revalidate: 3600 },
);

/** Daily contributions for the graph window that ends today. */
export async function getCachedContributions(): Promise<Activity[]> {
  try {
    return await getContributionsUntil(GITHUB_USERNAME, todayInColombo());
  } catch (error) {
    // Do not fail a deploy because the data source is down: the browser asks
    // again on load. At runtime, throwing keeps the last good page.
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw error;
  }
}
