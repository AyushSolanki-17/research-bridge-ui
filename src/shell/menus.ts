/**
 * Every place the app will have, as designed. A place without an address has no screen yet: it is
 * listed so that the shape of the app stays the same, and it cannot be pressed.
 */

import type { IconName } from "@/components/icons/Icon";
import type { Part } from "@/features/projects/data/project";
import { type GroupName, type MenuPlace, menuGroups } from "./menuGroups";

export type Place = {
  id: string;
  label: string;
  href?: string | undefined;
  icon?: IconName | undefined;
  count?: number | undefined;
};

export type PlaceGroup = { name?: string; places: Place[] };

export type AreaId =
  | "home"
  | "projects"
  | "discover"
  | "library"
  | "knowledge"
  | "learn"
  | "planner"
  | "agents"
  | "usage"
  | "settings"
  | "help";

/** Where each place leads, by its id. */
export type Links = Record<string, string | undefined>;

const RAIL: [AreaId, string, IconName][] = [
  ["home", "Home", "home"],
  ["projects", "Projects", "folder"],
  ["discover", "Discover", "compass"],
  ["library", "Library", "library"],
  ["knowledge", "Knowledge", "network"],
  ["learn", "Learn", "graduation"],
  ["planner", "Planner", "calendarDays"],
  ["agents", "Agents", "agent"],
  ["usage", "Usage", "gauge"],
  ["settings", "Settings", "settings"],
  ["help", "Help", "help"],
];

/** The first of these stand at the foot of the rail. */
export const FOOT: AreaId[] = ["usage", "settings", "help"];

export function railPlaces(links: Links, counts: Partial<Record<AreaId, number>> = {}): Place[] {
  return RAIL.map(([id, label, icon]) => ({ id, label, icon, href: links[id], count: counts[id] }));
}

type Entry = [id: string, label: string, icon: IconName];

const AREAS: Record<AreaId, [group: string, entries: Entry[]][]> = {
  home: [
    [
      "",
      [
        ["today", "Today", "home"],
        ["notifications", "Notifications", "bell"],
        ["running", "Running work", "loader"],
        ["goals", "Goals and progress", "target"],
      ],
    ],
  ],
  projects: [
    [
      "",
      [
        ["allProjects", "All projects", "folder"],
        ["newProject", "New project", "folderPlus"],
        ["import", "Import", "uploadTray"],
      ],
    ],
  ],
  discover: [
    [
      "Search",
      [
        ["findPapers", "Find papers", "search"],
        ["results", "Results", "listDots"],
        ["savedSearches", "Saved searches", "bell"],
        ["searchLog", "Search log", "history"],
      ],
    ],
    [
      "Around one paper",
      [
        ["citationMap", "Citation map", "waypoints"],
        ["whyCited", "Why it was cited", "quote"],
        ["cameAfter", "What came after", "arrowRight"],
      ],
    ],
    [
      "Around a field",
      [
        ["researchMap", "Research map", "map"],
        ["communities", "Communities", "people"],
        ["fieldPaths", "Paths between fields", "route"],
        ["datasets", "Datasets and software", "database"],
        ["overTime", "Change over time", "trend"],
      ],
    ],
    [
      "What to do next",
      [
        ["earlierWork", "Earlier work", "searchCheck"],
        ["gaps", "Gaps", "circleDashed"],
        ["radar", "Radar", "radar"],
        ["hypotheses", "Possible hypotheses", "bulb"],
      ],
    ],
  ],
  library: [
    [
      "",
      [
        ["allPapers", "All papers", "library"],
        ["readingQueue", "Reading queue", "bookmark"],
        ["duplicates", "Duplicates", "copy"],
        ["rights", "Rights", "scale"],
      ],
    ],
    [
      "Open paper",
      [
        ["read", "Read", "bookOpen"],
        ["paperEvidence", "Evidence", "quote"],
        ["notes", "Notes", "notebook"],
        ["ask", "Ask", "message"],
        ["aiOverview", "Overview by AI", "sparkles"],
      ],
    ],
  ],
  knowledge: [
    [
      "",
      [
        ["knowledgeMap", "Map", "network"],
        ["ideas", "Ideas", "bulb"],
        ["bringFiles", "Bring in files", "fileInput"],
        ["whatIKnow", "What I know", "circleCheck"],
        ["foundLinks", "Found links", "inbox"],
        ["conflicts", "Conflicting notes", "warning"],
      ],
    ],
  ],
  learn: [
    [
      "",
      [
        ["courses", "Courses", "graduation"],
        ["revise", "Revise", "repeat"],
        ["schedule", "Schedule", "calendarDays"],
        ["learnResults", "Results", "listChecks"],
      ],
    ],
    ["With my lab", [["teamCourse", "Team course", "people"]]],
  ],
  planner: [
    [
      "",
      [
        ["calendar", "Calendar", "calendarDays"],
        ["myTasks", "My tasks", "listChecks"],
      ],
    ],
  ],
  agents: [
    [
      "",
      [
        ["queue", "Queue", "listChecks"],
        ["connections", "Connected agents", "plug"],
        ["activity", "Activity log", "scroll"],
        ["connect", "Connect an agent", "plus"],
      ],
    ],
  ],
  usage: [
    [
      "",
      [
        ["usageCost", "Usage and cost", "gauge"],
        ["limit", "Limit", "circleAlert"],
      ],
    ],
  ],
  settings: [
    [
      "Me",
      [
        ["profile", "Profile", "user"],
        ["notificationSettings", "Notifications", "bell"],
        ["appearance", "Appearance", "sliders"],
        ["devices", "Devices", "laptop"],
        ["security", "Security", "key"],
        ["privacy", "Privacy and data", "lock"],
      ],
    ],
    [
      "Tools",
      [
        ["aiKeys", "AI and keys", "sparkles"],
        ["connectedApps", "Connected apps", "plug"],
        ["outsideTools", "Outside tools", "wrench"],
      ],
    ],
    [
      "Lab",
      [
        ["members", "Members", "people"],
        ["sharedNotes", "Shared notes", "book"],
      ],
    ],
  ],
  help: [["", [["helpHome", "Help", "help"]]]],
};

export function areaTitle(area: AreaId): string {
  return RAIL.find(([id]) => id === area)?.[1] ?? "";
}

export function areaGroups(
  area: AreaId,
  links: Links,
  counts: Record<string, number> = {},
): PlaceGroup[] {
  return AREAS[area].map(([name, entries]) => ({
    ...(name && { name }),
    places: entries.map(([id, label, icon]) => ({
      id,
      label,
      icon,
      href: links[id],
      count: counts[id],
    })),
  }));
}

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

export function projectGroups(links: Links, parts: Part[]): PlaceGroup[] {
  return menuGroups(projectPlaces(links), parts);
}
