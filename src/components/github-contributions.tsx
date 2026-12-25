"use client";

import { use, useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { Github } from "lucide-react";

import { todayInColombo } from "@/lib/contribution-window";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Activity } from "@/components/contribution-graph";
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphTotalCount,
} from "@/components/contribution-graph";

/**
 * The page is saved on the server, so on a quiet site it can be from an
 * earlier day. If the graph does not reach today, fetch the current data; if
 * that fails, the older graph stays.
 */
function useCurrentContributions(saved: Activity[]) {
  const [fresh, setFresh] = useState<Activity[] | null>(null);
  const savedEnd = saved.at(-1)?.date ?? "";

  useEffect(() => {
    if (savedEnd >= todayInColombo()) return;
    const controller = new AbortController();

    fetch("/api/contributions", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<Activity[]>) : null))
      .then((data) => {
        const end = data?.at(-1)?.date;
        if (data && end && end > savedEnd) setFresh(data);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [savedEnd]);

  return fresh ?? saved;
}

export function GitHubContributions({
  contributions,
  githubProfileUrl,
  className,
  hideHeader = false,
  hideMonthLabels = false,
  blockSize = 9,
  blockMargin = 3,
}: {
  contributions: Promise<Activity[]>;
  githubProfileUrl: string;
  className?: string;
  hideHeader?: boolean;
  hideMonthLabels?: boolean;
  blockSize?: number;
  blockMargin?: number;
}) {
  const data = useCurrentContributions(use(contributions));
  // When month labels are hidden the label-height row is dead space;
  // setting fontSize=0 collapses it (labelHeight = 0 + LABEL_MARGIN = 8px).
  const fontSize = hideMonthLabels ? 0 : 14;

  return (
    <TooltipProvider delayDuration={200}>
      <ContributionGraph
        className={cn("w-full gap-4", className)}
        data={data}
        blockSize={blockSize}
        blockMargin={blockMargin}
        blockRadius={2}
        fontSize={fontSize}
      >
        {!hideHeader && (
          <ContributionGraphTotalCount>
            {({ totalCount }) => (
              <div className="flex items-baseline justify-between gap-4 font-sans text-[14px] text-gl-text-muted">
                <p>
                  <span className="font-semibold text-gl-text tabular-nums">
                    {totalCount.toLocaleString("en")}
                  </span>{" "}
                  contributions since{" "}
                  {data.length > 0
                    ? format(parseISO(data[0].date), "MMM yyyy")
                    : "last year"}
                </p>
                <a
                  className="inline-flex items-center gap-1.5 text-[13px] transition-colors hover:text-gl-text"
                  href={githubProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="size-3.5" aria-hidden />
                  Thirana
                </a>
              </div>
            )}
          </ContributionGraphTotalCount>
        )}

        <ContributionGraphCalendar
          className="no-scrollbar"
          title="GitHub contributions by day"
          hideMonthLabels={hideMonthLabels}
        >
          {({ activity, dayIndex, weekIndex }) => (
            <Tooltip>
              <TooltipTrigger asChild>
                <g>
                  <ContributionGraphBlock
                    activity={activity}
                    dayIndex={dayIndex}
                    weekIndex={weekIndex}
                  />
                </g>
              </TooltipTrigger>
              <TooltipContent className="font-sans text-[12px]">
                <p>
                  {activity.count} contribution
                  {activity.count !== 1 ? "s" : ""} on{" "}
                  {format(parseISO(activity.date), "dd MMM yyyy")}
                </p>
              </TooltipContent>
            </Tooltip>
          )}
        </ContributionGraphCalendar>
      </ContributionGraph>
    </TooltipProvider>
  );
}

export function GitHubContributionsFallback() {
  return (
    <div className="flex h-[160px] w-full items-center justify-center">
      <Spinner className="text-gl-text-faint" />
    </div>
  );
}
