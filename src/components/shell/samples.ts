/** Every screen that a project's menu can have, for the preview page. */

import type { IconName } from "@/components/ui/Icon";
import type { MenuPlace } from "./menuGroups";

const HERE = "/preview/projects/menu";

const NAMES: Record<MenuPlace["group"], string[]> = {
  Plan: ["Overview", "Brainstorm", "Epics", "Board", "Sprints", "Timeline"],
  Research: [
    "Questions, decisions",
    "Papers",
    "Evidence",
    "Compare",
    "Experiments",
    "Claims",
    "Paper plan",
    "Review and export",
  ],
  Engineering: ["Agent work", "Code, pull requests", "Decision records"],
  Project: ["Artifacts", "People", "Project settings"],
};

const ICONS: Record<string, IconName> = {
  Brainstorm: "bulb",
  Epics: "layers",
  Timeline: "timeline",
  Papers: "papers",
  Evidence: "quote",
  Compare: "columns",
  "Paper plan": "penDoc",
  "Review and export": "upload",
  "Code, pull requests": "pullRequest",
  "Decision records": "signpost",
  Artifacts: "shapes",
  People: "people",
  "Project settings": "sliders",
  Overview: "overview",
  Board: "board",
  Sprints: "sprints",
  "Questions, decisions": "circleQuestion",
  Experiments: "flask",
  Claims: "scale",
  "Agent work": "agent",
};

export function samplePlaces(usesEpics = true): MenuPlace[] {
  return Object.entries(NAMES).flatMap(([group, labels]) =>
    labels
      .filter((label) => usesEpics || label !== "Epics")
      .map((label) => ({
        group: group as MenuPlace["group"],
        label,
        href: label === "Overview" ? HERE : `${HERE}#${label}`,
        ...(ICONS[label] && { icon: ICONS[label] }),
      })),
  );
}
