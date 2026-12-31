"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { ProjectList } from "@/features/projects/data/project";
import { SAMPLE_LIST } from "@/features/projects/data/samples";
import { ProjectListView } from "@/features/projects/list/ProjectListView";

const LONG: ProjectList = {
  projects: SAMPLE_LIST.projects.map((project) => ({
    ...project,
    name: LONG_TEXT,
    goal: LONG_TEXT,
  })),
  quiet: SAMPLE_LIST.quiet && { ...SAMPLE_LIST.quiet, last_open_item: LONG_TEXT },
};

export default function ProjectListPreview() {
  const [last, setLast] = useState("");
  const actions = {
    onArchive: (id: string) => setLast(`Archive ${id}`),
    onUnarchive: (id: string) => setLast(`Bring back ${id}`),
    onRestore: (id: string) => setLast(`Restore ${id}`),
    onDelete: (id: string) => setLast(`Delete ${id}`),
    onContinue: (id: string) => setLast(`Continue ${id}`),
    onLeaveQuiet: (id: string) => setLast(`Leave ${id}`),
  };
  const view = (value: ProjectList) => (
    <ProjectListView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_LIST),
          Empty: view({ projects: [], quiet: null }),
          "Long text": view(LONG),
          Loading: <ProjectListView data={LOADING} {...actions} />,
          Error: <ProjectListView data={FAILED} {...actions} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
