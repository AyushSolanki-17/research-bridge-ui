/** Shows a day such as "2027-01-31" in the person's own format. */
export function formatDay(day: string): string {
  // With a time, so that it is not read as midnight in London, which can be another day here.
  return formatDate(new Date(`${day}T00:00:00`));
}

/** Shows a moment, with its time. */
export function formatMoment(moment: string): string {
  return new Date(moment).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { dateStyle: "medium" });
}

/** Shows only the day of a moment, where the time adds nothing. */
export function formatDayOf(moment: string): string {
  return formatDate(new Date(moment));
}
