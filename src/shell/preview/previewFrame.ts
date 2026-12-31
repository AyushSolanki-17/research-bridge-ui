/** The frame as the design draws it around each previewed screen, with made-up names and counts. */

import type { FrameData } from "@/shell/AppFrame";
import { type AreaId, areaGroups, areaTitle, type Links, railPlaces } from "@/shell/menus";
import { projectGroups } from "@/shell/projectPlaces";

/** For each preview page: the area or project place it is, and the path the design shows. */
type Screen = { area?: AreaId; place: string; path: string };

const SCREENS: Record<string, Screen> = {
  "agents/queue": { area: "agents", place: "queue", path: "Agents / Queue" },
  "agents/new-task": { area: "agents", place: "queue", path: "Agents / Queue a task" },
  "agents/connect": { area: "agents", place: "connect", path: "Agents / Connect" },
  "agents/connections": { area: "agents", place: "connections", path: "Agents / Connected agents" },
  "agents/activity": { area: "agents", place: "activity", path: "Agents / Activity log" },
  "agents/task": { area: "agents", place: "web6", path: "Agents / Queue / WEB-6" },
  "agents/question": { area: "agents", place: "ldm14", path: "Agents / Question on LDM-14" },
  "home/today": { area: "home", place: "today", path: "Home" },
  "reviews/review": { place: "board", path: "Projects / LDM / LDM-12 / Review" },
  "reviews/work-record": { place: "agentWork", path: "Projects / LDM / Agent work / LDM-12" },
  "code/pulls": { place: "code", path: "Projects / LDM / Code and pull requests" },
  "artifacts/list": { place: "artifacts", path: "Projects / LDM / Artifacts" },
  "artifacts/artifact": { place: "artifacts", path: "Projects / LDM / Artifacts / Memory report" },
  "artifacts/templates": { place: "artifacts", path: "Projects / LDM / Artifacts / Templates" },
  "artifacts/add": { place: "artifacts", path: "Projects / LDM / Artifacts / Add" },
  "decision-records/list": { place: "records", path: "Projects / LDM / Decision records" },
  "decision-records/record": { place: "records", path: "Projects / LDM / Decision records / 4" },
  "sprints/flow": { place: "sprints", path: "Projects / LDM / Sprints" },
  "sprints/sprint": { place: "sprints", path: "Projects / LDM / Sprints / Window experiments" },
  "sprints/finish": { place: "sprints", path: "Projects / LDM / Sprints / Finish" },
  "sprints/timeline": { place: "timeline", path: "Projects / LDM / Timeline" },
  "imports/preview": { place: "board", path: "Projects / LDM / Import" },
};

const at = (screen: string) => `/preview/${screen}`;

const LINKS: Links = {
  home: at("home/today"),
  projects: at("sprints/flow"),
  agents: at("agents/queue"),
  today: at("home/today"),
  import: at("imports/preview"),
  queue: at("agents/queue"),
  connections: at("agents/connections"),
  activity: at("agents/activity"),
  connect: at("agents/connect"),
  web6: at("agents/task"),
  ldm14: at("agents/question"),
  board: at("reviews/review"),
  sprints: at("sprints/flow"),
  timeline: at("sprints/timeline"),
  agentWork: at("reviews/work-record"),
  code: at("code/pulls"),
  records: at("decision-records/list"),
  artifacts: at("artifacts/list"),
};

const AGENT_GROUPS = [
  {
    name: "Waiting for me",
    places: [
      {
        id: "ldm14",
        label: "LDM-14, a question",
        icon: "chatQuestion" as const,
        href: LINKS.ldm14,
      },
    ],
  },
  {
    name: "In progress",
    places: [{ id: "web6", label: "WEB-6, menu", icon: "circleDot" as const, href: LINKS.web6 }],
  },
];

const COUNTS = { queue: 8, connections: 4, notifications: 4, running: 3 };

function areaPanel(area: AreaId): FrameData["panel"] {
  const groups = areaGroups(area, LINKS, COUNTS);
  const title = areaTitle(area);
  return { label: title, title, groups: area === "agents" ? [...groups, ...AGENT_GROUPS] : groups };
}

const PROJECT_PANEL: FrameData["panel"] = {
  label: "Long documents with less memory",
  eyebrow: "LDM · Research and Engineering",
  title: "Long documents with less memory",
  groups: projectGroups(LINKS, ["research", "engineering"]),
};

export function previewFrame(path: string, isDark: boolean): FrameData {
  const screen = SCREENS[path] ?? { area: "home", place: "", path: "Preview" };
  return {
    rail: railPlaces(LINKS, { agents: 2 }),
    area: screen.area ?? "projects",
    panel: screen.area ? areaPanel(screen.area) : PROJECT_PANEL,
    current: screen.place,
    topBar: {
      crumbs: screen.path.split(" / ").map((label) => ({ label })),
      createHref: at("agents/new-task"),
      organization: { initial: "T", name: "Text Systems Lab" },
      account: { initials: "AR", name: "Asha Rao", notices: 4 },
      running: 3,
    },
    className: isDark ? "dark" : "light",
  };
}
