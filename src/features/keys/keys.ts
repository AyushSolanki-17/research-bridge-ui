/** Keys that let a script add runs to one project, and plain functions about them. */

export type ScriptKey = {
  id: string;
  name: string;
  last_four: string;
  made_by: string;
  made_at: string;
  /** The last day the key works, such as "2027-04-01". */
  ends_on: string;
  last_used_at: string | null;
  last_used_from: string | null;
};

/** The answer to making a key. The secret is in no later answer. */
export type NewKey = ScriptKey & { secret: string };

export type KeyRequest = { name: string; ends_on: string };

const DAY = 24 * 60 * 60 * 1000;
const SOON_DAYS = 14;

/** How long a new key works unless the person chooses another date. */
export const KEY_DAYS = 90;

/** A day as the date field writes it, in the person's own time zone. */
export function dayOf(date: Date): string {
  const two = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function daysFrom(date: Date, days: number): string {
  return dayOf(new Date(date.getTime() + days * DAY));
}

export type KeyEnd = "ended" | "soon" | "later";

export function keyEnd(endsOn: string, today: Date): KeyEnd {
  if (endsOn < dayOf(today)) return "ended";
  return endsOn <= daysFrom(today, SOON_DAYS) ? "soon" : "later";
}

/** Whether the address means "this computer", which no other computer can reach. */
export function isThisComputerOnly(address: string): boolean {
  if (!URL.canParse(address)) return false;
  const host = new URL(address).hostname;
  return ["localhost", "127.0.0.1", "[::1]"].includes(host) || host.endsWith(".localhost");
}
