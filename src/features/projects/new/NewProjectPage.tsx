"use client";

import { useRouter } from "next/navigation";
import type { NewProject } from "../data/project";
import { useCreateProject } from "../data/queries";
import { NewProjectView } from "./NewProjectView";

/** Page: creates a project and opens it. */
export function NewProjectPage() {
  const router = useRouter();
  const { mutateAsync: create } = useCreateProject();

  async function save(project: NewProject) {
    const created = await create({ ...project, short_name: project.short_name.toUpperCase() });
    router.push(`/projects/${created.id}`);
  }

  return <NewProjectView onCreate={save} />;
}
