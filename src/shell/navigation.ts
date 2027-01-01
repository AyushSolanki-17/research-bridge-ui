/** Which places of the app have a screen, and which of them belong to the screen that is open. */

import type { AreaId, Links } from "./menus";

export function areaOf(path: string): AreaId {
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

export const APP_LINKS: Links = {
  home: "/",
  projects: "/projects",
  discover: "/discover",
  settings: "/settings/appearance",
  today: "/",
  allProjects: "/projects",
  newProject: "/projects/new",
  findPapers: "/discover",
  appearance: "/settings/appearance",
};

export function projectLinks(projectId: string): Links {
  const base = `/projects/${projectId}`;
  return {
    overview: base,
    epics: `${base}/epics`,
    board: `${base}/board`,
    tickets: `${base}/tickets`,
    sprints: `${base}/sprints`,
    questions: `${base}/questions`,
    papers: `${base}/papers`,
    experiments: `${base}/experiments`,
    claims: `${base}/claims`,
    paperPlan: `${base}/paper-plan`,
    projectSettings: `${base}/settings`,
  };
}
