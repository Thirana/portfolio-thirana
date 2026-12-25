/**
 * The days shown on the home page graph: always this many week columns, so the
 * squares keep the size the card was designed around. The last column is the
 * current week, filled up to today.
 */
export const GRAPH_WEEKS = 35;

const colomboDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Colombo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's date in Colombo, as YYYY-MM-DD. */
export function todayInColombo(): string {
  return colomboDate.format(new Date());
}

/** The Sunday that opens the first column of a graph ending on `end`. */
export function graphStartDate(end: string): string {
  const date = new Date(`${end}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - date.getUTCDay() - (GRAPH_WEEKS - 1) * 7);
  return date.toISOString().slice(0, 10);
}
