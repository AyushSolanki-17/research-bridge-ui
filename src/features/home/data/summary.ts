import type { Home, HomeItem } from "./home";

export function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
}

export function describeWaiting(count: number): string {
  if (count === 0) return "Nothing waits for you";
  return count === 1 ? "1 decision waits for you" : `${count} decisions wait for you`;
}

export function waitingIn(home: Home, projectId: string): HomeItem[] {
  return home.needs_decision.filter((item) => item.project.id === projectId);
}

export function itemKey(item: HomeItem): string {
  return `${item.kind} ${item.ticket_id ?? item.project.id} ${item.title} ${item.date}`;
}
