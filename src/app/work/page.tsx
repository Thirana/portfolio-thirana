import type { Metadata } from "next";
import { getAllWork } from "@/lib/content";
import WorkCard from "@/components/WorkCard";
import WorkFilter from "@/components/WorkFilter";
import { PageIntro } from "@/components/PageIntro";
import { Seam } from "@/components/Section";
import { siteConfig } from "@/lib/site";

const description =
  "Engineering deep dives from production systems I have designed and run: the problem, the decisions and trade-offs, and what changed.";

export const metadata: Metadata = {
  title: "Work",
  description,
  alternates: {
    canonical: "/work",
  },
  openGraph: {
    type: "website",
    url: "/work",
    title: `Work | ${siteConfig.name}`,
    description,
  },
  twitter: {
    card: "summary",
    title: `Work | ${siteConfig.name}`,
    description,
    creator: siteConfig.authorHandle,
  },
};

export default async function WorkPage() {
  const work = await getAllWork();

  if (work.length === 0) {
    return (
      <div className="space-y-8">
        <PageIntro title="Work" lede={description} />
        <Seam />
        <p className="text-[17px] text-gl-text-muted">
          The first deep dive is being written.
        </p>
      </div>
    );
  }

  return (
    <WorkFilter
      title="Work"
      items={work.map((item) => ({
        slug: item.slug,
        topics: item.topics,
        card: <WorkCard work={item} headingLevel="h2" />,
      }))}
    />
  );
}
