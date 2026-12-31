/** Which places exist, and which of them belong to the screen that is open. */

import type { IconName } from "@/components/ui/Icon";
import type { MenuPlace } from "./menuGroups";

export type Place = { label: string; href: string; icon?: IconName };
export type Area = "home" | "projects" | "discover" | "settings";

export function areaOf(path: string): Area {
  if (path.startsWith("/projects")) return "projects";
  if (path.startsWith("/discover") || path.startsWith("/papers")) return "discover";
  if (path.startsWith("/settings")) return "settings";
  return "home";
}

/** The project whose screen is open, or an empty string. */
export function projectIdOf(path: string): string {
  const id = /^\/projects\/([^/]+)/.exec(path)?.[1] ?? "";
  return id === "new" ? "" : id;
}

export function projectPlaces(projectId: string): MenuPlace[] {
  const base = `/projects/${projectId}`;
  return [
    { group: "Plan", label: "Overview", href: base, icon: "overview" },
    { group: "Plan", label: "Board", href: `${base}/board`, icon: "board" },
    { group: "Plan", label: "Tickets", href: `${base}/tickets`, icon: "list" },
    { group: "Plan", label: "Sprints", href: `${base}/sprints`, icon: "sprints" },
  ];
}

export const AREA_PLACES: Record<Area, { title: string; places: Place[] }> = {
  home: { title: "Home", places: [{ label: "Today", href: "/" }] },
  projects: {
    title: "Projects",
    places: [
      { label: "All projects", href: "/projects" },
      { label: "New project", href: "/projects/new" },
    ],
  },
  discover: { title: "Discover", places: [{ label: "Find papers", href: "/discover" }] },
  settings: {
    title: "Settings",
    places: [{ label: "Appearance", href: "/settings/appearance" }],
  },
};
