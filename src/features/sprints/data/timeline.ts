/** The headings above the timeline: its months, or its weeks from Monday to Sunday. */

export type Zoom = "month" | "week";

export type Heading = { day: string; label: string; days: number };

const DAY = 86_400_000;

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

function nextStart(time: number, zoom: Zoom): number {
  const date = new Date(time);
  if (zoom === "month") return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
  const untilMonday = 8 - (date.getUTCDay() || 7);
  return time + untilMonday * DAY;
}

function labelOf(time: number, zoom: Zoom): string {
  const words: Intl.DateTimeFormatOptions =
    zoom === "month" ? { month: "long" } : { day: "numeric", month: "short" };
  return new Date(time).toLocaleDateString(undefined, { ...words, timeZone: "UTC" });
}

/** One heading for each month or week, as wide as its days inside the range. */
export function headingsBetween(first: string, last: string, zoom: Zoom): Heading[] {
  const end = Date.parse(last);
  const headings: Heading[] = [];
  for (let time = Date.parse(first); time < end; time = nextStart(time, zoom)) {
    const days = (Math.min(nextStart(time, zoom), end) - time) / DAY;
    headings.push({ day: isoDay(time), label: labelOf(time, zoom), days });
  }
  return headings;
}
