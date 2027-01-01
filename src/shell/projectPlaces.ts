/** Every place inside one project, as designed. */

import type { Part } from "@/features/projects";
import { type GroupName, type MenuPlace, menuGroups } from "./menuGroups";
import type { Entry, Links, PlaceGroup } from "./menus";

const PROJECT: [GroupName, Entry[]][] = [
  [
    "Plan",
    [
      ["overview", "Overview", "overview"],
      ["brainstorm", "Brainstorm", "bulb"],
      ["epics", "Epics", "layers"],
      ["board", "Board", "board"],
      ["sprints", "Sprints", "sprints"],
      ["timeline", "Timeline", "timeline"],
    ],
  ],
  [
    "Research",
    [
      ["questions", "Questions, decisions", "circleQuestion"],
      ["papers", "Papers", "papers"],
      ["evidence", "Evidence", "quote"],
      ["compare", "Compare", "columns"],
      ["experiments", "Experiments", "flask"],
      ["claims", "Claims", "scale"],
      ["paperPlan", "Paper plan", "penDoc"],
      ["reviewExport", "Review and export", "upload"],
    ],
  ],
  [
    "Engineering",
    [
      ["agentWork", "Agent work", "agent"],
      ["code", "Code, pull requests", "pullRequest"],
      ["records", "Decision records", "signpost"],
    ],
  ],
  [
    "Project",
    [
      ["artifacts", "Artifacts", "shapes"],
      ["people", "People", "people"],
      ["projectSettings", "Project settings", "sliders"],
    ],
  ],
];

/** The menu of one project. `tickets` is the list beside the board, which has a screen already. */
export function projectPlaces(links: Links, usesEpics = true): MenuPlace[] {
  const places = PROJECT.flatMap(([group, entries]) =>
    entries.map(([id, label, icon]) => ({ group, id, label, icon, href: links[id] })),
  );
  if (links.tickets) {
    const after = places.findIndex((place) => place.id === "board") + 1;
    const tickets = { group: "Plan" as const, id: "tickets", label: "Tickets" };
    places.splice(after, 0, { ...tickets, icon: "list", href: links.tickets });
  }
  return places.filter((place) => usesEpics || place.id !== "epics");
}

export function projectGroups(links: Links, parts: Part[], usesEpics = true): PlaceGroup[] {
  return menuGroups(projectPlaces(links, usesEpics), parts);
}
