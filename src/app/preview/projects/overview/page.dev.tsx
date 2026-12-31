"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { ProjectOverview } from "@/features/projects/data/overview";
import { SAMPLE_OVERVIEWS } from "@/features/projects/data/samples";
import { OverviewView } from "@/features/projects/project/OverviewView";

const EMPTY: ProjectOverview = {
  ...SAMPLE_OVERVIEWS.both,
  question: null,
  chain: [],
  waiting: [],
  decisions: [],
  sprint: null,
  epics: [],
  agents: [],
  code: [],
  questions: [],
  papers: [],
  experiments: [],
  claims: [],
  paper_plan: [],
};

const LONG: ProjectOverview = {
  ...SAMPLE_OVERVIEWS.both,
  name: LONG_TEXT,
  goal: LONG_TEXT,
  decisions: [{ id: "d", title: LONG_TEXT, detail: LONG_TEXT, href: "#" }],
};

const view = (value: ProjectOverview) => <OverviewView data={{ status: "ready", value }} />;

export default function OverviewPreview() {
  return (
    <Variants
      variants={{
        Both: view(SAMPLE_OVERVIEWS.both),
        Engineering: view(SAMPLE_OVERVIEWS.engineering),
        Research: view(SAMPLE_OVERVIEWS.research),
        "Epics off": view({ ...SAMPLE_OVERVIEWS.engineering, uses_epics: false }),
        Empty: view(EMPTY),
        "Long text": view(LONG),
        Loading: <OverviewView data={LOADING} />,
        Error: <OverviewView data={FAILED} />,
      }}
    />
  );
}
