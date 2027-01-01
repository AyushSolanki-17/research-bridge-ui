"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { NewProject, ProjectKind } from "../data/project";
import { useCreateProject } from "../data/queries";
import { NewProjectView } from "./NewProjectView";

function parseKind(value: string | null): ProjectKind {
  if (value === "engineering" || value === "research" || value === "both") return value;
  return "both";
}

/** Page: creates a project and opens it. */
export function NewProjectPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { mutateAsync: create } = useCreateProject();
  const startKind = parseKind(params.get("kind"));

  async function save(project: NewProject) {
    const created = await create({ ...project, short_name: project.short_name.toUpperCase() });
    router.push(`/projects/${created.id}`);
  }

  return <NewProjectView startKind={startKind} onCreate={save} />;
}
