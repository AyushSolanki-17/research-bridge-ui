/** Made-up artifacts and templates, for the preview pages and tests. */

import type { AddData, Refusal } from "./add";
import type { Artifact, ArtifactDetail, ArtifactList, ArtifactPlaces } from "./artifacts";
import type { TemplatesData } from "./templates";

export const SAMPLE_ARTIFACT_PLACES: ArtifactPlaces = {
  list: "/preview/artifacts/list",
  add: "/preview/artifacts/add",
  templates: "/preview/artifacts/templates",
  newTask: "/preview/agents/new-task",
  artifact: () => "/preview/artifacts/artifact",
};

const HREF = "/preview/artifacts/artifact";
const AGENT = { by: "agent", name: "Claude Code", model: "claude-opus" } as const;
const PERSON = { by: "person", name: "Asha" } as const;
const TICKET = { kind: "ticket", label: "LDM-12", href: HREF, detail: null } as const;

const REPORT: Artifact = {
  id: "report",
  name: "Memory report, window 512",
  kind: "report",
  lives_in: "here",
  address: null,
  made_by: AGENT,
  state: "saved",
  version: 2,
  versions: [
    { number: 1, saved_at: "2026-12-20T10:41:00", note: null },
    { number: 2, saved_at: "2026-12-22T19:20:00", note: "added window 1024" },
  ],
  missing_parts: [],
  links: [
    { ...TICKET, label: "LDM-12 Add windowed attention" },
    {
      kind: "run",
      label: "Runs 3, 5, 7 and 9",
      href: HREF,
      detail: "Numbers checked",
      is_checked: true,
    },
    { kind: "claim", label: "Window 512 halves memory use", href: HREF, detail: "Supports" },
    { kind: "code", label: "model/attention.py", href: HREF, detail: "a41c9e2" },
  ],
  may_be_outdated: null,
};

function artifact(part: Partial<Artifact> & Pick<Artifact, "id" | "name" | "kind">): Artifact {
  return { ...REPORT, versions: [], version: 1, links: [TICKET], ...part };
}

export const SAMPLE_ARTIFACTS: Artifact[] = [
  artifact({
    id: "record",
    name: "Make the window size a setting",
    kind: "decision_record",
    lives_in: "github",
    address: "ldm-code",
    state: "proposed",
    missing_parts: ["What follows"],
  }),
  REPORT,
  artifact({
    id: "spec",
    name: "Windowed attention",
    kind: "spec",
    lives_in: "github",
    address: "ldm-code",
    made_by: PERSON,
    state: "accepted",
  }),
  artifact({
    id: "guide",
    name: "How the attention layer works",
    kind: "guide",
    lives_in: "github",
    address: "ldm-code",
    made_by: PERSON,
    may_be_outdated: "LDM-12 changed the attention layer and did not change this file.",
  }),
  artifact({
    id: "link",
    name: "Data flow",
    kind: "diagram",
    lives_in: "link",
    address: "https://www.figma.com/file/made-up",
    made_by: PERSON,
  }),
];

export const SAMPLE_LIST: ArtifactList = {
  artifacts: SAMPLE_ARTIFACTS,
  offset: 0,
  total: 14,
  page_size: 5,
  folders: [
    { kind: "decision_record", count: 5 },
    { kind: "spec", count: 2 },
    { kind: "report", count: 3 },
    { kind: "diagram", count: 2 },
    { kind: "guide", count: 2 },
  ],
  makers: ["Asha", "Claude Code", "Codex"],
};

const PAGE = `<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif"><h1>Memory report</h1><p>Window 512 uses about half the memory of full attention.</p>`;

const READERS = { people: true, agents: true, guests: false };

export const SAMPLE_DETAIL: ArtifactDetail = {
  artifact: REPORT,
  content: { type: "page", address: `data:text/html,${encodeURIComponent(PAGE)}` },
  readers: READERS,
};

export const MISSING_DETAIL: ArtifactDetail = {
  artifact: SAMPLE_ARTIFACTS[0] ?? REPORT,
  content: { type: "text", text: "# Make the window size a setting\n## The problem\n…" },
  readers: READERS,
};

export const LINK_DETAIL: ArtifactDetail = {
  artifact: artifact({
    id: "link",
    name: "Data flow",
    kind: "diagram",
    lives_in: "link",
    address: "https://www.figma.com/file/made-up",
    made_by: PERSON,
    links: [],
  }),
  content: { type: "none", reason: "Only the name and address are saved: figma.com/file/made-up" },
  readers: READERS,
};

export const SAMPLE_REFUSAL: Refusal = {
  file: "report.html",
  line: 12,
  secret_kind: "an API key",
};

export const SAMPLE_ADD: AddData = {
  tickets: [
    { id: "t12", label: "LDM-12 Add windowed attention" },
    { id: "t14", label: "LDM-14 Write the memory test" },
  ],
  repositories: ["ldm-code", "ldm-paper"],
  found: [
    { path: "docs/decisions/", detail: "5 decision records found" },
    { path: "docs/specs/", detail: "2 specs found" },
    { path: "docs/attention.md", detail: "Guide" },
  ],
};

function template(id: string, name: string, must: string[], used: number) {
  const front = ["---", `kind: ${id}`, "status: proposed", "---"];
  const text = [...front, `# {title}`, ...must.map((part) => `## ${part}`)].join("\n");
  return { id, name, kind: id, text, must_have: must, used, lives_in: null };
}

export const SAMPLE_TEMPLATES: TemplatesData = {
  templates: [
    {
      ...template(
        "decision_record",
        "Decision record",
        ["The problem", "Options", "Decision", "What follows"],
        5,
      ),
      lives_in: "docs/templates/decision-record.md",
    },
    template("spec", "Spec", ["Goal", "What is not included", "How we know it is done"], 2),
    template("handover", "Handover", ["What was done", "What is left", "What to watch out for"], 4),
    template(
      "run_report",
      "Run report",
      ["Question", "Runs", "Numbers with their range", "What it means"],
      3,
    ),
    template(
      "bug_report",
      "Bug report",
      ["What happens", "What should happen", "How to repeat it"],
      0,
    ),
    template("review_notes", "Review notes", ["What was checked", "What was not", "Risks"], 0),
  ],
  guidelines: [
    {
      id: "g1",
      name: "Code in this project",
      text: "Tests go in tests/. One setting, one place",
      given_when: "They take any code ticket",
    },
    {
      id: "g2",
      name: "Reports",
      text: "Give the range and the number of runs. Say what is not known",
      given_when: "They write a report",
    },
    {
      id: "g3",
      name: "Words we use",
      text: "“Loss” means points of accuracy lost, not training loss",
      given_when: "They write any artifact",
    },
  ],
};
