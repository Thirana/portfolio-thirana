/**
 * The topics a work note can be filtered by on /work, in the order they appear
 * in that page's opening sentence. A note lists the ones it is mainly about
 * (three at most) in its `topics` frontmatter.
 */
export const WORK_TOPICS = [
  "browser",
  "network",
  "api",
  "database",
  "deploys",
  "security",
] as const;

export type WorkTopic = (typeof WORK_TOPICS)[number];

export function isWorkTopic(value: unknown): value is WorkTopic {
  return WORK_TOPICS.includes(value as WorkTopic);
}
