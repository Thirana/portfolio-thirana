/**
 * Next.js stores the address of the first page load as the address of that
 * route. If a visitor arrives on /work?topic=security, every later link to
 * /work brings the topic back, even after they cleared it. So the topic is
 * taken out of the URL before Next.js starts, and WorkFilter puts it back.
 */
let held: string | null = null;

/** Called from instrumentation-client.ts, before hydration. */
export function holdSharedWorkTopic() {
  const url = new URL(window.location.href);
  const topic = url.searchParams.get("topic");
  if (url.pathname !== "/work" || topic === null) return;

  held = topic;
  url.searchParams.delete("topic");
  window.history.replaceState(window.history.state, "", url);
}

/** The topic the visitor arrived with, once. */
export function takeSharedWorkTopic() {
  const topic = held;
  held = null;
  return topic;
}
