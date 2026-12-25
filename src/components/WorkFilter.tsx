"use client";

import { Suspense, useEffect, type CSSProperties, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { MousePointerClick } from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import { Seam } from "@/components/Section";
import { isWorkTopic, type WorkTopic } from "@/content/work-topics";
import { takeSharedWorkTopic } from "@/lib/shared-work-topic";

type WorkFilterProps = {
  title: string;
  items: { slug: string; topics: WorkTopic[]; card: ReactNode }[];
};

/** Each topic's pastel is a fill used in the card drawings, with its ink. */
const TOPIC_LOOK: Record<
  WorkTopic,
  { label: string; inStatus: string; fill: string; ink: string }
> = {
  browser: {
    label: "browser",
    inStatus: "the browser",
    fill: "var(--gl-pastel-teal)",
    ink: "var(--gl-swatch-6)",
  },
  network: {
    label: "network",
    inStatus: "the network",
    fill: "var(--gl-pastel-indigo)",
    ink: "var(--gl-swatch-2)",
  },
  api: {
    label: "API",
    inStatus: "the API",
    fill: "var(--gl-pastel-moss)",
    ink: "var(--gl-swatch-1)",
  },
  database: {
    label: "database",
    inStatus: "the database",
    fill: "var(--gl-pastel-plum)",
    ink: "var(--gl-swatch-3)",
  },
  deploys: {
    label: "deploys",
    inStatus: "deploys",
    fill: "var(--gl-pastel-brick)",
    ink: "var(--gl-swatch-5)",
  },
  security: {
    label: "security",
    inStatus: "security",
    fill: "var(--gl-pastel-ochre)",
    ink: "var(--gl-swatch-4)",
  },
};

/** Keeps the choice in the URL, so a filtered list can be shared. */
function setTopic(topic: WorkTopic | null) {
  const url = new URL(window.location.href);
  if (topic) url.searchParams.set("topic", topic);
  else url.searchParams.delete("topic");
  window.history.replaceState(null, "", url);
}

function WorkFilterView({
  title,
  items,
  active,
}: WorkFilterProps & { active: WorkTopic | null }) {
  const shown = active
    ? items.filter((item) => item.topics.includes(active))
    : items;

  const word = (topic: WorkTopic) => {
    const { label, fill, ink } = TOPIC_LOOK[topic];
    // A topic with no notes yet stays plain text: there is nothing to show.
    if (!items.some((item) => item.topics.includes(topic))) return label;

    return (
      <button
        type="button"
        aria-pressed={active === topic}
        onClick={() => setTopic(active === topic ? null : topic)}
        className="sketch topic-word"
        style={{ "--topic-fill": fill, "--topic-ink": ink } as CSSProperties}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="space-y-8">
      <PageIntro
        title={title}
        lede={
          <span data-filtered={active ? "" : undefined}>
            Engineering deep dives from production systems I have designed and
            run, from the {word("browser")} and the {word("network")} to the{" "}
            {word("api")}, the {word("database")}, {word("deploys")} and{" "}
            {word("security")}.
          </span>
        }
        ledeClassName="max-w-none leading-[1.9]"
      >
        {/* One line in both states, so picking a word does not move the page. */}
        <div className="flex min-h-7 items-center gap-2 font-sans text-[13px] text-gl-text-muted">
          <p role="status" className="flex items-center gap-1.5">
            {active ? (
              `${shown.length} of ${items.length} deep dives about ${TOPIC_LOOK[active].inStatus}`
            ) : (
              <>
                <MousePointerClick className="size-3.5" aria-hidden />
                Pick a colored word to filter the deep dives
              </>
            )}
          </p>
          {active ? (
            <button
              type="button"
              onClick={() => setTopic(null)}
              className="link-arrow cursor-pointer py-1"
            >
              Show all
            </button>
          ) : null}
        </div>
      </PageIntro>

      <Seam />

      <div className="space-y-4">
        {shown.map((item) => (
          <div key={item.slug}>{item.card}</div>
        ))}
      </div>
    </div>
  );
}

function WorkFilterFromUrl(props: WorkFilterProps) {
  const topic = useSearchParams().get("topic");

  // A shared link's topic was held back at startup; see shared-work-topic.ts.
  useEffect(() => {
    const shared = takeSharedWorkTopic();
    if (isWorkTopic(shared)) setTopic(shared);
  }, []);

  return (
    <WorkFilterView {...props} active={isWorkTopic(topic) ? topic : null} />
  );
}

/**
 * The /work page body. Its opening sentence is the filter: each topic in it is
 * a button that narrows the list below. The static HTML holds every note, and
 * the topic in the URL is applied in the browser.
 */
export default function WorkFilter(props: WorkFilterProps) {
  return (
    <Suspense fallback={<WorkFilterView {...props} active={null} />}>
      <WorkFilterFromUrl {...props} />
    </Suspense>
  );
}
