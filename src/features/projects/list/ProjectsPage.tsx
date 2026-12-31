"use client";

import { useProjects } from "../data/queries";
import { ProjectsView } from "./ProjectsView";

/** Page: every project. */
export function ProjectsPage() {
  return <ProjectsView data={useProjects()} />;
}
